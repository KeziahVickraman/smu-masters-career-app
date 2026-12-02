import wsoQuestions from "@/lib/data/wso-questions.json";
import preploungeQuestions from "@/lib/data/preplounge-questions.json";

// ─────────────────────────────────────────────────────────────────────────────
// Question source registry.
//
// Every place a question can come from is declared once here: its id (used in
// the `sources` request array and the toggle state), its origin label (stamped
// on each question), and its badge. The interview page renders its toggles and
// badges from this list, and the questions route selects from the bundled
// banks through `selectBankQuestions`.
//
// To add another bundled bank: drop a JSON file with the BankQuestion shape in
// lib/data/, add an entry to QUESTION_SOURCES with `kind: "bank"`, and register
// the file in BANKS below. Nothing else needs to change.
// ─────────────────────────────────────────────────────────────────────────────

export type SourceId =
  | "profile"
  | "saved_repos"
  | "tih"
  | "wso"
  | "preplounge"
  | "contacts";

export type QuestionOrigin =
  | "Generated"
  | "Tech Interview Handbook"
  | "Wall Street Oasis"
  | "PrepLounge"
  | "Contact Brief";

export type BadgeTone = "muted" | "warning" | "success" | "info" | "accent";

export interface QuestionSourceDef {
  id: SourceId;
  title: string;
  description: string;
  /** Origin stamped on questions from this source; absent for context-only sources */
  origin?: QuestionOrigin;
  badge?: string;
  badgeTone?: BadgeTone;
  /**
   * context  — feeds the generation prompt (profile, saved repos)
   * fetched  — ingested from a remote source and cached client-side (TIH)
   * bank     — bundled static question bank, selected server-side
   * contacts — questions carried on saved contact briefs
   */
  kind: "context" | "fetched" | "bank" | "contacts";
}

export const QUESTION_SOURCES: QuestionSourceDef[] = [
  {
    id: "profile",
    title: "Profile",
    description: "Your programme, focus areas, role, and skills — the base context.",
    kind: "context",
  },
  {
    id: "saved_repos",
    title: "Saved repos",
    description: "Enriched repos ground the technical questions.",
    kind: "context",
  },
  {
    id: "tih",
    title: "Tech Interview Handbook",
    description: "Coding, algorithms and behavioural questions.",
    origin: "Tech Interview Handbook",
    badge: "TIH",
    badgeTone: "info",
    kind: "fetched",
  },
  {
    id: "wso",
    title: "Finance technicals",
    description:
      "Curated bank of valuation, accounting, M&A and markets questions in the Wall Street Oasis style.",
    origin: "Wall Street Oasis",
    badge: "WSO",
    badgeTone: "warning",
    kind: "bank",
  },
  {
    id: "preplounge",
    title: "Consulting cases & fit",
    description:
      "Curated bank of case, market-sizing and fit questions in the PrepLounge style.",
    origin: "PrepLounge",
    badge: "PL",
    badgeTone: "success",
    kind: "bank",
  },
  {
    id: "contacts",
    title: "Contact briefs",
    description: "Questions your saved interviewers are likely to ask.",
    origin: "Contact Brief",
    badge: "Contact",
    badgeTone: "accent",
    kind: "contacts",
  },
];

export const DEFAULT_ACTIVE_SOURCES: SourceId[] = QUESTION_SOURCES.map((s) => s.id);

const BY_ORIGIN = new Map(
  QUESTION_SOURCES.filter((s) => s.origin).map((s) => [s.origin as string, s]),
);

export function sourceForOrigin(origin: string | undefined): QuestionSourceDef | undefined {
  return origin ? BY_ORIGIN.get(origin) : undefined;
}

export function isKnownOrigin(origin: unknown): origin is QuestionOrigin {
  return typeof origin === "string" && (origin === "Generated" || BY_ORIGIN.has(origin));
}

// ── Bundled banks ─────────────────────────────────────────────────────────────

export interface BankQuestion {
  id: string;
  source: string;
  category: string;
  topic: string;
  target_programmes: string[];
  target_roles: string[];
  target_industries: string[];
  difficulty: string;
  question: string;
  answer_framework: string;
  follow_up_questions?: string[];
  singapore_context?: string;
}

const BANKS: Partial<Record<SourceId, BankQuestion[]>> = {
  wso: wsoQuestions as BankQuestion[],
  preplounge: preploungeQuestions as BankQuestion[],
};

export function bankSize(id: SourceId): number {
  return BANKS[id]?.length ?? 0;
}

export interface BankProfile {
  programme: string;
  target_role: string;
  target_industry: string;
  focus_areas?: string[];
}

export interface SelectedBankQuestion {
  question: string;
  category: string;
  difficulty: string;
  answer_framework: string;
  origin: QuestionOrigin;
  topic: string;
  follow_up_questions?: string[];
  singapore_context?: string;
}

const MAX_PER_BANK = 5;

function words(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 2),
  );
}

function overlaps(a: Set<string>, b: Set<string>): boolean {
  for (const w of a) if (b.has(w)) return true;
  return false;
}

// A question needs two signals to agree (target role, programme, industry,
// focus area). One alone is not enough: an MSc Finance student aiming at
// banking should not get "Why consulting?" on the programme match alone.
const MIN_MATCH_SCORE = 4;

// Seniority and job-family words say nothing about the field, so they are
// ignored when comparing roles ("Risk Manager" must not match "Product Manager").
const GENERIC_ROLE_WORDS = new Set([
  "analyst", "associate", "manager", "senior", "junior", "lead", "head",
  "officer", "specialist", "team", "all", "and",
]);

function roleWordsOf(text: string): Set<string> {
  return new Set([...words(text)].filter((w) => !GENERIC_ROLE_WORDS.has(w)));
}

/**
 * Pick the bank questions that fit this profile. A bank that is switched on
 * but irrelevant to the profile contributes nothing, so an AI-track student is
 * not handed LBO questions by default.
 */
export function selectBankQuestions(
  activeSources: readonly string[],
  profile: BankProfile,
): SelectedBankQuestion[] {
  const roleWords = roleWordsOf(profile.target_role);
  const focusWords = words((profile.focus_areas ?? []).join(" "));
  const out: SelectedBankQuestion[] = [];

  for (const def of QUESTION_SOURCES) {
    if (def.kind !== "bank" || !def.origin) continue;
    if (!activeSources.includes(def.id)) continue;
    const bank = BANKS[def.id] ?? [];

    const scored = bank
      .map((q) => {
        let score = 0;
        if (q.target_programmes.includes(profile.programme)) score += 3;
        if (q.target_industries.includes(profile.target_industry)) score += 2;
        if (q.target_roles.some((r) => overlaps(roleWordsOf(r), roleWords))) score += 3;
        if (overlaps(words(`${q.topic} ${q.target_roles.join(" ")}`), focusWords)) score += 2;
        return { q, score };
      })
      .filter((s) => s.score >= MIN_MATCH_SCORE)
      .sort((a, b) => b.score - a.score);

    // One question per topic first, so a small bank still gives a spread.
    const seenTopics = new Set<string>();
    const picked: BankQuestion[] = [];
    for (const { q } of scored) {
      if (picked.length >= MAX_PER_BANK) break;
      if (seenTopics.has(q.topic)) continue;
      seenTopics.add(q.topic);
      picked.push(q);
    }
    for (const { q } of scored) {
      if (picked.length >= MAX_PER_BANK) break;
      if (!picked.includes(q)) picked.push(q);
    }

    for (const q of picked) {
      out.push({
        question: q.question,
        category: q.category,
        difficulty: q.difficulty,
        answer_framework: q.answer_framework,
        origin: def.origin,
        topic: q.topic,
        ...(q.follow_up_questions?.length
          ? { follow_up_questions: q.follow_up_questions }
          : {}),
        ...(q.singapore_context ? { singapore_context: q.singapore_context } : {}),
      });
    }
  }

  return out;
}
