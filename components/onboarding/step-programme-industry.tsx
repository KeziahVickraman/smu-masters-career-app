"use client";

import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { focusAreasFor, MAX_FOCUS_AREAS } from "@/lib/focus-areas";
import {
  INDUSTRIES,
  PROGRAMMES,
  PROGRAMME_YEARS,
  type Industry,
  type Programme,
  type ProgrammeYear,
} from "@/lib/schema";

export type Step1Value = {
  programme?: Programme;
  programme_year?: ProgrammeYear;
  current_industry?: Industry;
  target_industry?: Industry;
  focus_areas?: string[];
};

export type Step1Errors = Partial<Record<keyof Step1Value, string>>;

type StepProgrammeIndustryProps = {
  value: Step1Value;
  errors: Step1Errors;
  onChange: (next: Step1Value) => void;
};

export function StepProgrammeIndustry({
  value,
  errors,
  onChange,
}: StepProgrammeIndustryProps) {
  const areas = focusAreasFor(value.programme);
  const picked = value.focus_areas ?? [];
  const atMax = picked.length >= MAX_FOCUS_AREAS;

  function toggleArea(label: string) {
    const next = picked.includes(label)
      ? picked.filter((l) => l !== label)
      : atMax
        ? picked
        : [...picked, label];
    onChange({ ...value, focus_areas: next });
  }

  return (
    <Card interactive={false} className="animate-fade-up">
      <h2 className="font-display text-[2rem] italic text-primary">
        Programme &amp; Industry
      </h2>
      <p className="mt-2 text-sm text-ink-secondary">
        These fields shape your default career pathways and content mix.
      </p>

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="programme">SMU Masters programme</Label>
          <Select
            value={value.programme}
            onValueChange={(programme) =>
              // Focus areas belong to a programme — switching programme clears them.
              onChange({
                ...value,
                programme: programme as Programme,
                focus_areas:
                  programme === value.programme ? value.focus_areas : [],
              })
            }
          >
            <SelectTrigger id="programme" aria-invalid={!!errors.programme}>
              <SelectValue placeholder="Select programme" />
            </SelectTrigger>
            <SelectContent>
              {PROGRAMMES.map((p) => (
                <SelectItem key={p} value={p}>
                  {p}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.programme ? (
            <p className="text-xs text-accent">{errors.programme}</p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="programme_year">Programme year</Label>
          <Select
            value={value.programme_year}
            onValueChange={(programme_year) =>
              onChange({
                ...value,
                programme_year: programme_year as ProgrammeYear,
              })
            }
          >
            <SelectTrigger id="programme_year" aria-invalid={!!errors.programme_year}>
              <SelectValue placeholder="Select year" />
            </SelectTrigger>
            <SelectContent>
              {PROGRAMME_YEARS.map((y) => (
                <SelectItem key={y} value={y}>
                  {y}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.programme_year ? (
            <p className="text-xs text-accent">{errors.programme_year}</p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="current_industry">Current industry</Label>
          <Select
            value={value.current_industry}
            onValueChange={(current_industry) =>
              onChange({
                ...value,
                current_industry: current_industry as Industry,
              })
            }
          >
            <SelectTrigger id="current_industry" aria-invalid={!!errors.current_industry}>
              <SelectValue placeholder="Select current industry" />
            </SelectTrigger>
            <SelectContent>
              {INDUSTRIES.map((i) => (
                <SelectItem key={i} value={i}>
                  {i}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.current_industry ? (
            <p className="text-xs text-accent">{errors.current_industry}</p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="target_industry">Target industry</Label>
          <Select
            value={value.target_industry}
            onValueChange={(target_industry) =>
              onChange({
                ...value,
                target_industry: target_industry as Industry,
              })
            }
          >
            <SelectTrigger id="target_industry" aria-invalid={!!errors.target_industry}>
              <SelectValue placeholder="Select target industry" />
            </SelectTrigger>
            <SelectContent>
              {INDUSTRIES.map((i) => (
                <SelectItem key={i} value={i}>
                  {i}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.target_industry ? (
            <p className="text-xs text-accent">{errors.target_industry}</p>
          ) : null}
        </div>
      </div>

      {areas.length > 0 && (
        <div className="mt-8 border-t border-border pt-6">
          <Label>Focus areas (optional, up to {MAX_FOCUS_AREAS})</Label>
          <p className="mt-1 text-[0.8125rem] text-ink-muted">
            Common directions for {value.programme!.replace(/_/g, " ")}. Your
            picks suggest target roles and skills in the next steps, and sharpen
            repo search, skills analysis and interview questions.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {areas.map((area) => {
              const on = picked.includes(area.label);
              return (
                <button
                  key={area.label}
                  type="button"
                  aria-pressed={on}
                  disabled={!on && atMax}
                  onClick={() => toggleArea(area.label)}
                  className={`border px-3 py-1.5 text-[0.8125rem] font-medium transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50 ${
                    on
                      ? "border-primary bg-primary text-white"
                      : "border-border bg-surface text-ink-secondary hover:border-border-strong hover:text-ink"
                  }`}
                >
                  {area.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </Card>
  );
}

