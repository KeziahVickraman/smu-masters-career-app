import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";
import {
  describeApiError,
  extractLastJsonObject,
  normaliseUrl,
  runWithWebSearch,
} from "@/lib/claude-web";
import type { ContactCandidate } from "@/lib/contacts";

// ─────────────────────────────────────────────────────────────────────────────
// Contact lookup, step 1 — find who a name + company refers to.
//
// Returns up to three candidate matches for the user to confirm before a full
// brief is built. Confirming first is what stops a common name from silently
// producing a confident brief about the wrong person.
// ─────────────────────────────────────────────────────────────────────────────

export const maxDuration = 120;

interface SearchRequest {
  name?: string;
  company?: string;
  role?: string;
}

export interface ContactSearchResponse {
  candidates: ContactCandidate[];
  /** Short note when nothing confident was found */
  note?: string;
}

const SYSTEM = `You identify which real professional a name refers to, using web search, so a student can prepare to contact them about a job or career conversation.

Search for the person by name together with the company (and role, if given). Return up to 3 distinct people who plausibly match, most likely first. If one person clearly matches, return just that one.

Rules:
- Use only public professional information: employer pages, conference and event listings, news, published articles, professional profiles surfaced in search results.
- Never include home addresses, personal phone numbers, family details, or personal (non-professional) social media.
- Do not guess. If the search does not surface someone matching both the name and the company, return an empty candidates array and say so in "note".
- "evidence" is one sentence naming what ties this person to the name and company.
- "source_url" must be a URL that appeared in your search results. Omit it rather than invent one.

Return ONLY a JSON object, no markdown fences:
{
  "candidates": [
    {
      "name": "<full name as published>",
      "headline": "<current role, one line>",
      "company": "<current employer>",
      "location": "<city or country, if known>",
      "evidence": "<one sentence>",
      "source_url": "<url>",
      "confidence": "high" | "medium" | "low"
    }
  ],
  "note": "<optional: what was not found>"
}`;

function str(v: unknown): string {
  return typeof v === "string" ? v.trim() : "";
}

export async function POST(req: NextRequest) {
  const anthropicKey = process.env.ANTHROPIC_API_KEY;
  if (!anthropicKey || anthropicKey === "your_anthropic_api_key_here") {
    return NextResponse.json(
      { error: "ANTHROPIC_API_KEY is not configured in .env.local." },
      { status: 503 },
    );
  }

  let body: SearchRequest;
  try {
    body = (await req.json()) as SearchRequest;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const name = str(body.name).slice(0, 120);
  const company = str(body.company).slice(0, 120);
  const role = str(body.role).slice(0, 120);

  if (!name || !company) {
    return NextResponse.json(
      { error: "Both a name and a company are required." },
      { status: 400 },
    );
  }

  const client = new Anthropic({ apiKey: anthropicKey });

  let run;
  try {
    run = await runWithWebSearch(client, {
      system: SYSTEM,
      user: `Name: ${name}\nCompany: ${company}${role ? `\nRole (as the student understands it): ${role}` : ""}\n\nFind who this is and return the JSON object.`,
      maxTokens: 2000,
      maxSearches: 4,
    });
  } catch (err) {
    const { message, status } = describeApiError(err);
    return NextResponse.json({ error: message }, { status });
  }

  if (run.problem === "refusal") {
    return NextResponse.json(
      { error: "The lookup was declined. Try a different name or company." },
      { status: 422 },
    );
  }

  const parsed = extractLastJsonObject(run.text);
  if (!parsed) {
    return NextResponse.json(
      { error: "The lookup did not return a usable result. Try again." },
      { status: 502 },
    );
  }

  const rawCandidates = Array.isArray(parsed.candidates) ? parsed.candidates : [];
  const candidates: ContactCandidate[] = rawCandidates
    .map((c) => c as Record<string, unknown>)
    .filter((c) => str(c.name))
    .slice(0, 3)
    .map((c) => {
      const url = str(c.source_url);
      // Keep a source link only if the search really returned it.
      const urlOk =
        /^https?:\/\//.test(url) &&
        (run.searchedUrls.size === 0 || run.searchedUrls.has(normaliseUrl(url)));
      const confidence = str(c.confidence);
      return {
        name: str(c.name),
        headline: str(c.headline),
        company: str(c.company) || company,
        ...(str(c.location) ? { location: str(c.location) } : {}),
        evidence: str(c.evidence),
        ...(urlOk ? { source_url: url } : {}),
        confidence:
          confidence === "high" || confidence === "medium" ? confidence : "low",
      };
    });

  const payload: ContactSearchResponse = {
    candidates,
    ...(str(parsed.note) ? { note: str(parsed.note) } : {}),
  };
  return NextResponse.json(payload);
}
