// ─────────────────────────────────────────────────────────────────────────────
// Contact briefs — shared types and localStorage helpers.
//
// A brief is a structured profile of someone the user plans to reach out to
// (interviewer, alumnus, hiring manager), built from public web pages and,
// optionally, profile text the user pastes in. Briefs describe real people, so
// they are kept in this browser only (localStorage) and never sent anywhere
// except back to the brief route when the user asks to enrich one.
// ─────────────────────────────────────────────────────────────────────────────

export const RELATIONSHIPS = [
  "Interviewer",
  "Hiring manager",
  "Recruiter",
  "Alumnus",
  "Industry contact",
] as const;
export type Relationship = (typeof RELATIONSHIPS)[number];

/** One possible match for a name + company lookup, shown for the user to confirm. */
export interface ContactCandidate {
  name: string;
  headline: string;
  company: string;
  location?: string;
  /** One line on why this is believed to be the person */
  evidence: string;
  source_url?: string;
  confidence: "high" | "medium" | "low";
}

export interface BriefLink {
  title: string;
  url: string;
  /** article | talk | interview | podcast | paper | post | profile | news | other */
  type?: string;
  date?: string;
  takeaway?: string;
  /**
   * true  — the URL appeared in the web search results for this brief
   * false — it did not; treat the link as unverified
   * undefined — search results were not available to check against
   */
  verified?: boolean;
}

export interface BriefKpi {
  metric: string;
  why: string;
}

export interface BriefOverlap {
  keyword: string;
  connection: string;
}

export interface BriefQuestion {
  question: string;
  category: "Behavioural" | "Technical" | "Case" | "Culture";
  difficulty: "Easy" | "Medium" | "Hard";
  answer_framework: string;
}

export interface ContactBrief {
  id: string;
  created_at: string;
  updated_at: string;
  /** Profile the brief was written against (keywords come from it) */
  profile_id: string | null;
  relationship: Relationship;
  /** True once the user has pasted profile text to enrich the brief */
  enriched_from_paste: boolean;

  person: {
    name: string;
    current_role: string;
    company: string;
    location?: string;
    summary: string;
    career_path: string[];
    shared_background: string[];
  };
  /** Inferred from role and company — not facts about the person */
  kpis: BriefKpi[];
  public_output: BriefLink[];
  projects: { name: string; description: string; url?: string; verified?: boolean }[];
  industry_context: { point: string; url?: string; verified?: boolean }[];
  keyword_overlap: BriefOverlap[];
  outreach_note: string;
  follow_up_note: string;
  /** Questions this person is likely to ask — filled for interviewers / hiring managers */
  likely_questions: BriefQuestion[];
  questions_to_ask: string[];
  /** How much public material was found */
  coverage: "rich" | "moderate" | "thin";
  /** What could not be found or confirmed */
  gaps: string[];
}

// ── Storage ───────────────────────────────────────────────────────────────────

export const KEY_CONTACTS = "smu_contacts";
export const MAX_CONTACTS = 30;

export function readContacts(): ContactBrief[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY_CONTACTS);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as ContactBrief[]) : [];
  } catch {
    return [];
  }
}

export function writeContacts(briefs: ContactBrief[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY_CONTACTS, JSON.stringify(briefs.slice(0, MAX_CONTACTS)));
}

/** Insert or replace a brief (newest first). */
export function upsertContact(brief: ContactBrief): ContactBrief[] {
  const rest = readContacts().filter((b) => b.id !== brief.id);
  const next = [brief, ...rest];
  writeContacts(next);
  return next.slice(0, MAX_CONTACTS);
}

export function deleteContact(id: string): ContactBrief[] {
  const next = readContacts().filter((b) => b.id !== id);
  writeContacts(next);
  return next;
}
