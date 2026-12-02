"use client";

import { useMemo, useState } from "react";

import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";
import {
  SKILLS_AI_AND_ML,
  SKILLS_BUSINESS_AND_DOMAIN,
  SKILLS_DATA_AND_ANALYTICS,
  SKILLS_FINANCE,
  SKILLS_SOFT_SKILLS,
  SKILLS_TECHNOLOGY,
  type SkillAiAndMl,
  type SkillBusinessAndDomain,
  type SkillDataAndAnalytics,
  type SkillFinance,
  type SkillSoftSkills,
  type SkillTechnology,
  type SkillsSelfReported,
} from "@/lib/schema";

export type Step3Value = SkillsSelfReported;
export type Step3Errors = Partial<Record<keyof SkillsSelfReported, string>>;

type StepSkillsProps = {
  value: Step3Value;
  errors: Step3Errors;
  onChange: (next: Step3Value) => void;
  /** Skills suggested by the programme's focus areas (step 1) */
  suggested?: string[];
};

function toggleInArray<T extends string>(arr: readonly T[], item: T): T[] {
  return arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item];
}

export function StepSkills({
  value,
  errors,
  onChange,
  suggested = [],
}: StepSkillsProps) {
  const suggestedSet = useMemo(() => new Set(suggested), [suggested]);

  const baseGroups = useMemo(
    () => [
      {
        key: "data_and_analytics" as const,
        title: "Data & Analytics",
        items: SKILLS_DATA_AND_ANALYTICS as readonly SkillDataAndAnalytics[],
      },
      {
        key: "ai_and_ml" as const,
        title: "AI & ML",
        items: SKILLS_AI_AND_ML as readonly SkillAiAndMl[],
      },
      {
        key: "finance" as const,
        title: "Finance",
        items: SKILLS_FINANCE as readonly SkillFinance[],
      },
      {
        key: "technology" as const,
        title: "Technology",
        items: SKILLS_TECHNOLOGY as readonly SkillTechnology[],
      },
      {
        key: "soft_skills" as const,
        title: "Soft Skills",
        items: SKILLS_SOFT_SKILLS as readonly SkillSoftSkills[],
      },
      {
        key: "business_and_domain" as const,
        title: "Business & Domain",
        items: SKILLS_BUSINESS_AND_DOMAIN as readonly SkillBusinessAndDomain[],
      },
    ],
    [],
  );

  // Groups holding the most suggested skills come first, so a Marketing or LLM
  // student is not led with Python and PyTorch.
  const groups = useMemo(() => {
    const count = (items: readonly string[]) =>
      items.filter((i) => suggestedSet.has(i)).length;
    return baseGroups
      .map((g, i) => ({ g, i, n: count(g.items) }))
      .sort((a, b) => b.n - a.n || a.i - b.i)
      .map(({ g, n }) => ({ ...g, suggestedCount: n }));
  }, [baseGroups, suggestedSet]);

  // Open every group that has suggestions; with none, open the first group.
  const [openKeys, setOpenKeys] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(
      groups.map((g, i) => [
        g.key,
        suggestedSet.size > 0 ? g.suggestedCount > 0 : i === 0,
      ]),
    ),
  );

  const missingSuggested = suggested.filter(
    (s) => !Object.values(value).some((arr) => (arr as string[] | undefined)?.includes(s)),
  );

  function addAllSuggested() {
    const next = { ...value } as Record<string, string[]>;
    for (const g of baseGroups) {
      const current = (value[g.key] ?? []) as string[];
      const add = (g.items as readonly string[]).filter(
        (i) => suggestedSet.has(i) && !current.includes(i),
      );
      if (add.length > 0) next[g.key] = [...current, ...add];
    }
    onChange(next as unknown as Step3Value);
  }

  return (
    <Card interactive={false} className="animate-fade-up">
      <h2 className="font-display text-[2rem] italic text-primary">Skills</h2>
      <p className="mt-2 text-sm text-ink-secondary">
        Select skills you already have. This is used for skills-gap and recommendations.
      </p>

      {suggested.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border border-border bg-surface-muted px-4 py-3">
          <p className="text-[0.8125rem] text-ink-secondary">
            {suggested.length} skills are marked{" "}
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent">
              Suggested
            </span>{" "}
            from your focus areas. Tick only the ones you actually have.
          </p>
          {missingSuggested.length > 0 && (
            <button
              type="button"
              onClick={addAllSuggested}
              className="text-[0.8125rem] font-medium text-primary underline-offset-2 hover:underline"
            >
              I have all {missingSuggested.length} — tick them
            </button>
          )}
        </div>
      )}

      <div className="mt-8 space-y-4">
        {groups.map((group, groupIdx) => {
          const selected = (value[group.key] ?? []) as readonly string[];
          const open = openKeys[group.key] ?? false;
          return (
            <Collapsible
              key={group.key}
              open={open}
              onOpenChange={(nextOpen) =>
                setOpenKeys((prev) => ({ ...prev, [group.key]: nextOpen }))
              }
            >
              <div className="flex items-end justify-between rounded-md border border-border bg-surface px-4 py-3">
                <div>
                  <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                    Group {groupIdx + 1} / {groups.length}
                    {group.suggestedCount > 0 && (
                      <span className="ml-2 text-accent">
                        · {group.suggestedCount} suggested
                      </span>
                    )}
                  </p>
                  <p className="mt-1 text-[1.125rem] font-medium text-ink">
                    {group.title}
                  </p>
                </div>
                <CollapsibleTrigger
                  className={cn(
                    "text-sm font-medium text-ink-secondary transition-colors duration-150 hover:text-ink",
                  )}
                >
                  {open ? "Collapse" : "Expand"}
                </CollapsibleTrigger>
              </div>

              <CollapsibleContent className="mt-3">
                <div className="grid gap-3 md:grid-cols-2">
                  {group.items.map((skill) => {
                    const id = `${group.key}-${skill}`.replace(/\s+/g, "_");
                    const checked = selected.includes(skill);
                    const isSuggested = suggestedSet.has(skill);
                    return (
                      <label
                        key={skill}
                        htmlFor={id}
                        className="flex cursor-pointer items-center gap-3 rounded-md border border-border bg-surface-muted px-4 py-3 transition-colors duration-150 hover:border-border-strong"
                      >
                        <Checkbox
                          id={id}
                          checked={checked}
                          onCheckedChange={() => {
                            // Toggling is a pure state transition; it keeps ordering stable.
                            onChange({
                              ...value,
                              [group.key]: toggleInArray(selected, skill as string),
                            } as Step3Value);
                          }}
                        />
                        <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
                          <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-ink-secondary">
                            {skill}
                          </p>
                          {isSuggested && (
                            <span className="shrink-0 font-mono text-[9px] font-semibold uppercase tracking-wider text-accent">
                              Suggested
                            </span>
                          )}
                        </div>
                      </label>
                    );
                  })}
                </div>
                {errors[group.key] ? (
                  <p className="mt-2 text-xs text-accent">{errors[group.key]}</p>
                ) : null}
              </CollapsibleContent>
            </Collapsible>
          );
        })}
      </div>
    </Card>
  );
}

