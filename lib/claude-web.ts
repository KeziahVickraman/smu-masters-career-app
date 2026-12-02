import Anthropic from "@anthropic-ai/sdk";

// ─────────────────────────────────────────────────────────────────────────────
// Server-side helper: run one Claude request with the web search tool and get
// back the final text plus every URL the search actually returned.
//
// Web search runs on Anthropic's servers, so there is no tool loop to drive
// here — but a long search turn can stop with `pause_turn`, in which case the
// assistant turn is sent back unchanged and the server resumes it.
// ─────────────────────────────────────────────────────────────────────────────

// Same model as the rest of the app's routes.
export const WEB_MODEL = "claude-sonnet-4-6";

const MAX_CONTINUATIONS = 2;
// Per-request ceiling. Without it a slow search turn can hold the route open
// for many minutes; the SDK default is 10 minutes plus retries.
const REQUEST_TIMEOUT_MS = 150_000;

export interface WebRunResult {
  /** All text blocks of the final turn, concatenated */
  text: string;
  /** URLs that appeared in web search results during the run */
  searchedUrls: Set<string>;
  /** Set when the run did not finish normally */
  problem?: "refusal" | "max_tokens" | "paused";
}

export async function runWithWebSearch(
  client: Anthropic,
  opts: {
    system: string;
    user: string;
    maxTokens: number;
    maxSearches: number;
  },
): Promise<WebRunResult> {
  const messages: Anthropic.MessageParam[] = [{ role: "user", content: opts.user }];
  const searchedUrls = new Set<string>();
  let text = "";
  let problem: WebRunResult["problem"];

  for (let i = 0; i <= MAX_CONTINUATIONS; i++) {
    const response = await client.messages.create(
      {
        model: WEB_MODEL,
        max_tokens: opts.maxTokens,
        system: opts.system,
        // Basic search variant, chosen for latency. In testing, one brief
        // on web_search_20260209 (which filters results by running code
        // server-side) with 8 searches took ~5 minutes; this variant with 5
        // searches took ~90 seconds. The two changes were not timed separately.
        tools: [
          {
            type: "web_search_20250305",
            name: "web_search",
            max_uses: opts.maxSearches,
          },
        ],
        messages,
      },
      { timeout: REQUEST_TIMEOUT_MS, maxRetries: 0 },
    );

    for (const block of response.content) {
      if (block.type === "text") {
        text += block.text;
      } else if (block.type === "web_search_tool_result") {
        // On success `content` is a list of results; on failure it is an error object.
        if (Array.isArray(block.content)) {
          for (const result of block.content) {
            if (result.type === "web_search_result" && result.url) {
              searchedUrls.add(normaliseUrl(result.url));
            }
          }
        }
      }
    }

    if (response.stop_reason === "pause_turn") {
      // Resume: send the assistant turn back as-is, with no extra user message.
      messages.push({ role: "assistant", content: response.content });
      problem = "paused";
      continue;
    }

    problem =
      response.stop_reason === "refusal"
        ? "refusal"
        : response.stop_reason === "max_tokens"
          ? "max_tokens"
          : undefined;
    break;
  }

  return { text, searchedUrls, problem };
}

/** Strip fragments, tracking params and trailing slashes so URLs compare cleanly. */
export function normaliseUrl(url: string): string {
  try {
    const u = new URL(url);
    u.hash = "";
    for (const key of [...u.searchParams.keys()]) {
      if (/^(utm_|fbclid|gclid|ref$|trk)/i.test(key)) u.searchParams.delete(key);
    }
    return `${u.origin}${u.pathname.replace(/\/+$/, "")}${u.search}`.toLowerCase();
  } catch {
    return url.trim().toLowerCase();
  }
}

/**
 * Pull the last complete top-level JSON object out of model text. Web-search
 * answers may carry a sentence of preamble before the JSON, so a plain
 * JSON.parse on the whole text is not reliable.
 */
export function extractLastJsonObject(text: string): Record<string, unknown> | null {
  let found: Record<string, unknown> | null = null;
  let pos = 0;
  while (pos < text.length) {
    const start = text.indexOf("{", pos);
    if (start === -1) break;
    let depth = 0;
    let inStr = false;
    let esc = false;
    let end = -1;
    for (let i = start; i < text.length; i++) {
      const ch = text[i];
      if (esc) { esc = false; continue; }
      if (ch === "\\" && inStr) { esc = true; continue; }
      if (ch === '"') { inStr = !inStr; continue; }
      if (inStr) continue;
      if (ch === "{") depth++;
      else if (ch === "}") { depth--; if (depth === 0) { end = i; break; } }
    }
    if (end === -1) break;
    try {
      const obj = JSON.parse(text.slice(start, end + 1)) as unknown;
      if (obj && typeof obj === "object" && !Array.isArray(obj)) {
        found = obj as Record<string, unknown>;
      }
      pos = end + 1;
    } catch {
      // Not valid JSON from this brace — try the next one.
      pos = start + 1;
    }
  }
  return found;
}

/** Map an Anthropic SDK error to a short message and HTTP status for the client. */
export function describeApiError(err: unknown): { message: string; status: number } {
  if (err instanceof Anthropic.APIConnectionTimeoutError) {
    return { message: "The research took too long and was stopped. Try again.", status: 504 };
  }
  if (err instanceof Anthropic.AuthenticationError) {
    return { message: "The Anthropic API key was rejected.", status: 503 };
  }
  if (err instanceof Anthropic.RateLimitError) {
    return { message: "Rate limited by the Claude API — try again in a minute.", status: 429 };
  }
  if (err instanceof Anthropic.BadRequestError) {
    return { message: `The Claude API rejected the request: ${err.message}`, status: 502 };
  }
  if (err instanceof Anthropic.APIError) {
    return { message: `Claude API error (${err.status ?? "network"}).`, status: 502 };
  }
  return { message: String(err), status: 500 };
}
