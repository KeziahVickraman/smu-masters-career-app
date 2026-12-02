"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { NoActiveProfile } from "@/components/layout/no-active-profile";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useProfiles } from "@/contexts/profile-context";
import { generateId } from "@/lib/profiles";
import {
  BRIEF_SECTIONS,
  deleteContact,
  MAX_BRIEF_SEARCHES,
  readContacts,
  RELATIONSHIPS,
  upsertContact,
  type ContactBrief,
  type ContactCandidate,
  type Relationship,
} from "@/lib/contacts";
import type { ContactSearchResponse } from "@/app/api/contacts/search/route";
import type {
  BriefStreamLine,
  ContactBriefBody,
} from "@/app/api/contacts/brief/route";
import type { WebRunEvent } from "@/lib/claude-web";

const MAX_PASTE_CHARS = 12000;

type Stage =
  | { status: "idle" }
  | { status: "searching" }
  | { status: "candidates"; candidates: ContactCandidate[]; note?: string }
  | { status: "building"; name: string }
  | { status: "error"; message: string };

// ── Helpers ───────────────────────────────────────────────────────────────────

function readSavedRepoNames(): string[] {
  try {
    const raw = localStorage.getItem("smu_github_repos");
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((r) => (r as { full_name?: unknown }).full_name)
      .filter((n): n is string => typeof n === "string")
      .slice(0, 10);
  } catch {
    return [];
  }
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) throw new Error(data.error ?? `Request failed (${res.status}).`);
  return data;
}

/**
 * Request a brief. The route streams JSON lines: progress while the research
 * runs, then the brief or an error.
 */
async function requestBrief(
  body: unknown,
  onProgress: (event: WebRunEvent) => void,
): Promise<ContactBriefBody> {
  const res = await fetch("/api/contacts/brief", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok || !res.body) {
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(data.error ?? `Request failed (${res.status}).`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let brief: ContactBriefBody | null = null;

  const handle = (raw: string) => {
    if (!raw.trim()) return;
    const line = JSON.parse(raw) as BriefStreamLine;
    if (line.type === "progress") onProgress(line.event);
    else if (line.type === "result") brief = line.brief;
    else throw new Error(line.message);
  };

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let nl: number;
    while ((nl = buffer.indexOf("\n")) !== -1) {
      handle(buffer.slice(0, nl));
      buffer = buffer.slice(nl + 1);
    }
  }
  handle(buffer);

  if (!brief) throw new Error("The research stopped before the brief was finished. Try again.");
  return brief;
}

function formatElapsed(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

/** Live view of a brief being built: what has been searched, read, and written. */
function BuildProgress({ name, events }: { name: string; events: WebRunEvent[] }) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const started = Date.now();
    const id = window.setInterval(
      () => setElapsed(Math.round((Date.now() - started) / 1000)),
      1000,
    );
    return () => window.clearInterval(id);
  }, []);

  const steps = events.map((e, i) => {
    if (e.kind === "search") {
      const searchNo = events.slice(0, i + 1).filter((x) => x.kind === "search").length;
      return {
        label: `Search ${searchNo} of up to ${MAX_BRIEF_SEARCHES}`,
        detail: `“${e.query}”`,
      };
    }
    if (e.kind === "results") {
      const shown = e.sites.slice(0, 4).join(", ");
      const more = e.sites.length > 4 ? ` and ${e.sites.length - 4} more` : "";
      return {
        label: `Read ${e.count} ${e.count === 1 ? "result" : "results"}`,
        detail: shown ? `${shown}${more}` : "",
      };
    }
    if (e.kind === "section") {
      const section = BRIEF_SECTIONS.find((sec) => sec.key === e.key);
      return { label: `Writing: ${section?.label ?? e.key}`, detail: "" };
    }
    return {
      label: "Research done, writing the brief",
      detail: "The longest part. Each section is listed as it is written.",
    };
  });
  if (steps.length === 0) {
    steps.push({ label: "Starting the research", detail: "" });
  }

  return (
    <Card interactive={false} className="mt-5">
      <div className="flex items-baseline justify-between gap-4">
        <p className="text-sm text-ink-secondary">
          Researching {name} and writing the brief. This takes one to two minutes.
        </p>
        <span className="shrink-0 font-mono text-xs text-ink-muted" aria-hidden>
          {formatElapsed(elapsed)}
        </span>
      </div>
      <ol role="status" className="mt-4 flex flex-col gap-2.5">
        {steps.map((step, i) => {
          const current = i === steps.length - 1;
          return (
            <li key={i} className="flex gap-3 text-sm animate-fade-up">
              <span className="mt-[0.4rem] flex h-2 w-2 shrink-0 items-center justify-center">
                <span
                  className={`inline-block h-2 w-2 rounded-full ${
                    current ? "animate-pulse bg-primary" : "bg-border-strong"
                  }`}
                />
              </span>
              <span className="min-w-0">
                <span className={current ? "font-medium text-ink" : "text-ink-secondary"}>
                  {step.label}
                  {current ? "…" : ""}
                </span>
                {step.detail && (
                  <span className="block break-words text-xs text-ink-muted">
                    {step.detail}
                  </span>
                )}
              </span>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}

const COVERAGE_TONE = { rich: "success", moderate: "info", thin: "warning" } as const;
const CONFIDENCE_TONE = { high: "success", medium: "info", low: "warning" } as const;

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-ink-muted">
      {children}
    </p>
  );
}

function SourceLink({ url, verified }: { url?: string; verified?: boolean }) {
  if (!url) return null;
  let host = url;
  try {
    host = new URL(url).hostname.replace(/^www\./, "");
  } catch { /* keep raw */ }
  return (
    <span className="ml-1.5 inline-flex items-center gap-1.5 font-mono text-[11px]">
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="text-primary underline-offset-2 hover:underline"
      >
        {host} ↗
      </a>
      {verified === false && (
        <span
          className="text-warning"
          title="This link was not among the search results for this brief — open it to check before relying on it."
        >
          unverified
        </span>
      )}
    </span>
  );
}

function CopyableNote({ title, text }: { title: string; text: string }) {
  const [copied, setCopied] = useState(false);
  if (!text) return null;
  return (
    <div className="border border-border bg-surface-muted px-4 py-3">
      <div className="flex items-center justify-between gap-3">
        <SectionLabel>{title}</SectionLabel>
        <button
          type="button"
          onClick={() => {
            void navigator.clipboard.writeText(text).then(() => {
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            });
          }}
          className="text-[0.8125rem] font-medium text-primary underline-offset-2 hover:underline"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <p className="mt-2 whitespace-pre-wrap text-[0.9375rem] leading-6 text-ink-secondary">
        {text}
      </p>
    </div>
  );
}

// ── Brief view ────────────────────────────────────────────────────────────────

function BriefView({
  brief,
  busy,
  onEnrich,
  onDelete,
}: {
  brief: ContactBrief;
  busy: boolean;
  onEnrich: (pasted: string) => void;
  onDelete: () => void;
}) {
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasted, setPasted] = useState("");
  const tooLong = pasted.length > MAX_PASTE_CHARS;
  const p = brief.person;

  return (
    <Card interactive={false} className="animate-fade-up">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-[1.75rem] italic leading-tight text-primary">
            {p.name}
          </h2>
          <p className="mt-1 text-[0.9375rem] text-ink-secondary">
            {[p.current_role, p.company, p.location].filter(Boolean).join(" · ")}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="muted">{brief.relationship}</Badge>
          <Badge tone={COVERAGE_TONE[brief.coverage]}>{brief.coverage} coverage</Badge>
        </div>
      </div>

      {p.summary && (
        <p className="mt-4 text-[0.9375rem] leading-7 text-ink">{p.summary}</p>
      )}

      {brief.coverage === "thin" && !brief.enriched_from_paste && (
        <div className="mt-4 border border-warning/40 bg-surface-muted px-4 py-3 text-[0.8125rem] text-ink-secondary">
          Little is public about this person, so the brief is short. Paste their
          profile text below to fill in the career history.
        </div>
      )}

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        {p.career_path.length > 0 && (
          <div>
            <SectionLabel>Career path</SectionLabel>
            <ul className="mt-2 space-y-1.5 text-[0.875rem] leading-6 text-ink-secondary">
              {p.career_path.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          </div>
        )}
        {p.shared_background.length > 0 && (
          <div>
            <SectionLabel>Shared background</SectionLabel>
            <ul className="mt-2 space-y-1.5 text-[0.875rem] leading-6 text-ink-secondary">
              {p.shared_background.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {brief.kpis.length > 0 && (
        <div className="mt-6">
          <SectionLabel>Likely KPIs — inferred from the role, not stated by them</SectionLabel>
          <ul className="mt-2 space-y-2">
            {brief.kpis.map((k, i) => (
              <li key={i} className="text-[0.875rem] leading-6 text-ink-secondary">
                <span className="font-medium text-ink">{k.metric}</span>
                {k.why ? ` — ${k.why}` : ""}
              </li>
            ))}
          </ul>
        </div>
      )}

      {brief.public_output.length > 0 && (
        <div className="mt-6">
          <SectionLabel>Articles, talks and public output</SectionLabel>
          <ul className="mt-2 space-y-2.5">
            {brief.public_output.map((o, i) => (
              <li key={i} className="text-[0.875rem] leading-6 text-ink-secondary">
                <span className="font-medium text-ink">{o.title}</span>
                {o.type || o.date ? (
                  <span className="ml-1.5 font-mono text-[11px] text-ink-muted">
                    {[o.type, o.date].filter(Boolean).join(" · ")}
                  </span>
                ) : null}
                <SourceLink url={o.url} verified={o.verified} />
                {o.takeaway && <p>{o.takeaway}</p>}
              </li>
            ))}
          </ul>
        </div>
      )}

      {brief.projects.length > 0 && (
        <div className="mt-6">
          <SectionLabel>Projects</SectionLabel>
          <ul className="mt-2 space-y-2">
            {brief.projects.map((o, i) => (
              <li key={i} className="text-[0.875rem] leading-6 text-ink-secondary">
                <span className="font-medium text-ink">{o.name}</span>
                {o.description ? ` — ${o.description}` : ""}
                <SourceLink url={o.url} verified={o.verified} />
              </li>
            ))}
          </ul>
        </div>
      )}

      {brief.industry_context.length > 0 && (
        <div className="mt-6">
          <SectionLabel>Industry context</SectionLabel>
          <ul className="mt-2 space-y-2">
            {brief.industry_context.map((o, i) => (
              <li key={i} className="text-[0.875rem] leading-6 text-ink-secondary">
                {o.point}
                <SourceLink url={o.url} verified={o.verified} />
              </li>
            ))}
          </ul>
        </div>
      )}

      {brief.keyword_overlap.length > 0 && (
        <div className="mt-6">
          <SectionLabel>Where your profile meets their work</SectionLabel>
          <ul className="mt-2 space-y-2">
            {brief.keyword_overlap.map((o, i) => (
              <li key={i} className="flex flex-wrap items-baseline gap-2 text-[0.875rem] leading-6 text-ink-secondary">
                <Badge tone="primary">{o.keyword}</Badge>
                <span className="min-w-0 flex-1">{o.connection}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <CopyableNote title="Outreach note" text={brief.outreach_note} />
        <CopyableNote title="Follow-up note" text={brief.follow_up_note} />
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        {brief.likely_questions.length > 0 && (
          <div>
            <SectionLabel>Questions they may ask you</SectionLabel>
            <ul className="mt-2 space-y-2 text-[0.875rem] leading-6 text-ink-secondary">
              {brief.likely_questions.map((q, i) => (
                <li key={i}>{q.question}</li>
              ))}
            </ul>
            <p className="mt-2 text-[0.8125rem] text-ink-muted">
              These also appear in{" "}
              <Link href="/interview-prep" className="text-primary underline-offset-2 hover:underline">
                Interview Prep
              </Link>{" "}
              with answer frameworks.
            </p>
          </div>
        )}
        {brief.questions_to_ask.length > 0 && (
          <div>
            <SectionLabel>Questions to ask them</SectionLabel>
            <ul className="mt-2 space-y-2 text-[0.875rem] leading-6 text-ink-secondary">
              {brief.questions_to_ask.map((q, i) => (
                <li key={i}>{q}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {brief.gaps.length > 0 && (
        <div className="mt-6">
          <SectionLabel>Not found</SectionLabel>
          <ul className="mt-2 space-y-1 text-[0.8125rem] leading-6 text-ink-muted">
            {brief.gaps.map((g, i) => (
              <li key={i}>{g}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Paste to enrich */}
      <div className="mt-6 border-t border-border pt-4">
        {!pasteOpen ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setPasteOpen(true)}
              className="text-sm font-medium text-primary underline-offset-2 hover:underline"
            >
              {brief.enriched_from_paste
                ? "Paste updated profile text and rebuild →"
                : "Paste their profile text to enrich this brief →"}
            </button>
            <Button variant="danger" size="compact" onClick={onDelete} disabled={busy}>
              Delete brief
            </Button>
          </div>
        ) : (
          <div>
            <Label htmlFor={`paste-${brief.id}`}>Profile text</Label>
            <p className="mt-1 text-[0.8125rem] text-ink-muted">
              Open their public profile, copy the About and Experience sections,
              and paste them here. The brief is rebuilt using it.
            </p>
            <Textarea
              id={`paste-${brief.id}`}
              value={pasted}
              onChange={(e) => setPasted(e.target.value)}
              rows={7}
              className="mt-3"
              placeholder="Paste profile text…"
            />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <p className={`font-mono text-[11px] ${tooLong ? "text-accent" : "text-ink-muted"}`}>
                {pasted.length.toLocaleString()} / {MAX_PASTE_CHARS.toLocaleString()} characters
                {tooLong ? " — too long, trim to About and Experience" : ""}
              </p>
              <div className="flex gap-2">
                <Button variant="secondary" size="compact" onClick={() => setPasteOpen(false)}>
                  Cancel
                </Button>
                <Button
                  size="compact"
                  disabled={busy || tooLong || pasted.trim().length < 40}
                  onClick={() => {
                    onEnrich(pasted.trim());
                    setPasteOpen(false);
                    setPasted("");
                  }}
                >
                  Rebuild brief
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function ContactsPage() {
  const { activeProfile, activeProfileId } = useProfiles();

  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [relationship, setRelationship] = useState<Relationship>("Interviewer");

  const [stage, setStage] = useState<Stage>({ status: "idle" });
  // What the research has done so far, streamed from the brief route.
  const [buildEvents, setBuildEvents] = useState<WebRunEvent[]>([]);
  const [briefs, setBriefs] = useState<ContactBrief[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    const stored = readContacts();
    setBriefs(stored);
    setOpenId(stored[0]?.id ?? null);
  }, []);

  const busy = stage.status === "searching" || stage.status === "building";
  const user = activeProfile?.user;

  const search = useCallback(async () => {
    setStage({ status: "searching" });
    try {
      const data = await postJson<ContactSearchResponse>("/api/contacts/search", {
        name,
        company,
        role,
      });
      setStage({ status: "candidates", candidates: data.candidates, note: data.note });
    } catch (err) {
      setStage({ status: "error", message: err instanceof Error ? err.message : String(err) });
    }
  }, [name, company, role]);

  // Build (or rebuild) a brief. `existing` is set when enriching a saved brief.
  const build = useCallback(
    async (
      candidate: ContactCandidate,
      rel: Relationship,
      opts: { existing?: ContactBrief; pastedProfile?: string } = {},
    ) => {
      setStage({ status: "building", name: candidate.name });
      setBuildEvents([]);
      try {
        const briefBody = await requestBrief({
          candidate,
          relationship: rel,
          profile: user
            ? {
                programme: user.programme,
                current_role: user.current_role,
                years_experience: user.years_experience,
                target_role: user.target_role,
                target_industry: user.target_industry,
                focus_areas: user.focus_areas,
                skills: Object.values(user.skills_self_reported ?? {}).flat(),
                target_companies: user.target_companies,
              }
            : undefined,
          savedRepos: readSavedRepoNames(),
          pastedProfile: opts.pastedProfile,
        }, (event) => setBuildEvents((prev) => [...prev, event]));
        const now = new Date().toISOString();
        const brief: ContactBrief = {
          ...briefBody,
          id: opts.existing?.id ?? generateId(),
          created_at: opts.existing?.created_at ?? now,
          updated_at: now,
          profile_id: activeProfileId,
          relationship: rel,
          enriched_from_paste: !!opts.pastedProfile || !!opts.existing?.enriched_from_paste,
        };
        setBriefs(upsertContact(brief));
        setOpenId(brief.id);
        setStage({ status: "idle" });
        if (!opts.existing) {
          setName("");
          setCompany("");
          setRole("");
        }
      } catch (err) {
        setStage({ status: "error", message: err instanceof Error ? err.message : String(err) });
      }
    },
    [user, activeProfileId],
  );

  const enrich = useCallback(
    (brief: ContactBrief, pasted: string) => {
      void build(
        {
          name: brief.person.name,
          company: brief.person.company,
          headline: brief.person.current_role,
          location: brief.person.location,
          evidence: "",
          confidence: "high",
        },
        brief.relationship,
        { existing: brief, pastedProfile: pasted },
      );
    },
    [build],
  );

  const open = briefs.find((b) => b.id === openId) ?? null;

  return (
    <>
      <SiteHeader />
      <main className="app-shell">
        <Link
          href="/"
          className="text-sm font-medium text-ink-secondary transition-colors duration-150 hover:text-ink"
        >
          ← Back to dashboard
        </Link>

        <section className="mt-8 content-narrow animate-fade-up">
          <h1 className="font-display text-[3rem] italic leading-[1.1] text-primary">
            Contact briefs
          </h1>
          <p className="mt-3 text-[0.9375rem] leading-7 text-ink-secondary">
            Look up someone you are about to reach out to. You get who they are,
            what they are likely measured on, what they have published, where
            their work meets your profile, and an outreach and follow-up note.
          </p>
        </section>

        {!activeProfile ? (
          <section className="mt-12">
            <NoActiveProfile feature="A contact brief" />
          </section>
        ) : (
          <>
            {/* Lookup form */}
            <Card interactive={false} className="mt-8 animate-fade-up">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!busy && name.trim() && company.trim()) void search();
                }}
              >
                <div className="grid gap-5 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="contact-name">Name</Label>
                    <Input
                      id="contact-name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Jane Tan"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contact-company">Company</Label>
                    <Input
                      id="contact-company"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="e.g. DBS"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contact-role">Role (optional)</Label>
                    <Input
                      id="contact-role"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      placeholder="e.g. Head of Data Science"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contact-relationship">They are your</Label>
                    <Select
                      value={relationship}
                      onValueChange={(v) => setRelationship(v as Relationship)}
                    >
                      <SelectTrigger id="contact-relationship">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {RELATIONSHIPS.map((r) => (
                          <SelectItem key={r} value={r}>
                            {r}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                  <p className="max-w-xl text-[0.8125rem] text-ink-muted">
                    Uses public web pages only. Briefs are stored in this browser
                    and nowhere else.
                  </p>
                  <Button type="submit" disabled={busy || !name.trim() || !company.trim()}>
                    {stage.status === "searching" ? "Searching…" : "Find this person"}
                  </Button>
                </div>
              </form>
            </Card>

            {/* Status */}
            {stage.status === "searching" && (
              <p className="mt-5 animate-pulse text-sm text-ink-muted">
                Searching the web for {name.trim()} at {company.trim()}…
              </p>
            )}
            {stage.status === "building" && (
              <BuildProgress name={stage.name} events={buildEvents} />
            )}
            {stage.status === "error" && (
              <Card interactive={false} className="mt-5">
                <p className="text-sm font-medium text-ink">That didn’t work</p>
                <p className="mt-1 text-sm text-ink-secondary">{stage.message}</p>
              </Card>
            )}

            {/* Candidates — confirm before building */}
            {stage.status === "candidates" && (
              <section className="mt-6 animate-fade-up">
                <SectionLabel>
                  {stage.candidates.length > 0
                    ? "Confirm the right person"
                    : "No confident match"}
                </SectionLabel>
                {stage.note && (
                  <p className="mt-2 text-[0.8125rem] text-ink-muted">{stage.note}</p>
                )}
                <div className="mt-3 grid gap-3">
                  {stage.candidates.map((c, i) => (
                    <Card key={i} interactive={false}>
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <p className="text-[0.9375rem] font-medium text-ink">
                            {c.name}
                            <Badge tone={CONFIDENCE_TONE[c.confidence]} className="ml-2">
                              {c.confidence} match
                            </Badge>
                          </p>
                          <p className="mt-1 text-sm text-ink-secondary">
                            {[c.headline, c.company, c.location].filter(Boolean).join(" · ")}
                          </p>
                          {c.evidence && (
                            <p className="mt-2 text-[0.8125rem] leading-5 text-ink-muted">
                              {c.evidence}
                              <SourceLink url={c.source_url} />
                            </p>
                          )}
                        </div>
                        <Button size="compact" onClick={() => void build(c, relationship)}>
                          This is them
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-3 text-[0.8125rem] text-ink-muted">
                  <span>
                    {stage.candidates.length > 0 ? "None of these?" : "Sure of the details?"}
                  </span>
                  <button
                    type="button"
                    className="font-medium text-primary underline-offset-2 hover:underline"
                    onClick={() =>
                      void build(
                        {
                          name: name.trim(),
                          company: company.trim(),
                          headline: role.trim(),
                          evidence: "Entered by the student; not confirmed by search.",
                          confidence: "low",
                        },
                        relationship,
                      )
                    }
                  >
                    Build a brief from the name and company as typed →
                  </button>
                </div>
              </section>
            )}

            {/* Saved briefs */}
            {briefs.length > 0 && (
              <section className="mt-10">
                <SectionLabel>Saved briefs · {briefs.length}</SectionLabel>
                <div className="mt-3 flex flex-wrap gap-2">
                  {briefs.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      aria-pressed={b.id === openId}
                      onClick={() => setOpenId(b.id)}
                      className={`border px-3 py-1.5 text-left text-[0.8125rem] transition-colors duration-150 ${
                        b.id === openId
                          ? "border-primary bg-primary text-white"
                          : "border-border bg-surface text-ink-secondary hover:border-border-strong hover:text-ink"
                      }`}
                    >
                      <span className="font-medium">{b.person.name}</span>
                      <span className="opacity-70"> · {b.person.company}</span>
                    </button>
                  ))}
                </div>

                {open && (
                  <div className="mt-5">
                    <BriefView
                      key={`${open.id}-${open.updated_at}`}
                      brief={open}
                      busy={busy}
                      onEnrich={(pasted) => enrich(open, pasted)}
                      onDelete={() => {
                        if (!window.confirm(`Delete the brief for ${open.person.name}?`)) return;
                        const next = deleteContact(open.id);
                        setBriefs(next);
                        setOpenId(next[0]?.id ?? null);
                      }}
                    />
                  </div>
                )}
              </section>
            )}

            {briefs.length === 0 && stage.status === "idle" && (
              <p className="mt-8 text-sm text-ink-muted">
                No briefs yet. Start with your next interviewer or an alumnus at a
                target company.
              </p>
            )}
          </>
        )}
      </main>
    </>
  );
}
