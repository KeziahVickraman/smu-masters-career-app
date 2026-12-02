# Design System — SMU Career Companion

Read this before writing any UI. It replaces the earlier DESIGN.md and
APP_REDESIGN.md, which described two different visual directions.

## Where the values live

Tokens are defined once, in [app/globals.css](app/globals.css), inside the
`@theme` blocks. That file is the source of truth; this document explains how
to use the tokens and does not repeat every value. There is no
`tailwind.config.ts` — Tailwind v4 reads the theme from the CSS.

- Use the Tailwind utilities (`bg-paper`, `text-ink-muted`, `border-border`).
- In plain CSS or inline styles use the variables (`var(--color-accent)`).
- Do not write hex values in components. If a colour is missing, add a token.

## Direction

The app takes its look from [smu.edu.sg](https://www.smu.edu.sg/): SMU blue and
gold on clean, cool neutrals, condensed sans headlines, small radii, soft
shadows, and the angled panel as a motif. It should read as part of the SMU
family while staying a calm, data-dense working tool.

The audience is SMU Masters students: capable, short on time, often on a phone
between classes.

## Colour

| Token | Use |
|---|---|
| `primary` / `primary-hover` | SMU blue `#151c55`: header, hero, headings, primary buttons, active states |
| `gold` | SMU gold `#8a704c`: fills and rules — the one gold call-to-action, card top rules, the hero panel |
| `gold-dark` | Gold text on light surfaces (eyebrows, subtitles), gold hover |
| `gold-light` | Gold text and rules on navy (logo, active nav underline) |
| `paper` | Page background |
| `paper-dark` | Section breaks, secondary containers, progress tracks |
| `surface` | Cards, inputs, elevated containers |
| `surface-muted` | Table row hover, quiet fills, badge backgrounds |
| `ink` / `ink-secondary` / `ink-muted` | Body text, supporting text, captions and placeholders |
| `accent` | Red. Errors, required marks and destructive actions only |
| `border` | Decorative lines: cards, dividers, table rows |
| `border-control` | The boundary of anything you can type in or tick |
| `border-strong` | Emphasis borders |
| `success` / `warning` / `info` | Status only, always paired with a text label |

Rules:

- Navy carries the brand; gold is the highlight. Gold appears a few times per
  screen at most, and only one gold button.
- On navy use white, `white/75` or `gold-light` for text. Never `gold` or
  `gold-dark` text on navy, and never `gold-light` text on a light surface.
- Every text token is at least 4.5:1 on all four light surfaces, and white on
  `gold` is 4.66:1. `border-control` is at least 3:1. Re-check contrast before
  changing or adding a colour.
- Never rely on colour alone to carry meaning; pair it with a word or icon.
- No gradients. No coloured card backgrounds. Light mode only.
- `primary-light` is a legacy alias of `primary-hover`; use `primary-hover`.

## Typography

| Role | Font | Size / weight |
|---|---|---|
| Display | Barlow Condensed | 2.5rem mobile, 3.5rem desktop / 600 |
| H1 | Barlow Condensed | 2rem / 600 |
| H2 | Barlow Condensed | 1.75rem / 600 |
| H3 | Barlow Condensed | 1.25rem / 600 |
| Body | Hanken Grotesk | 1rem / 400 |
| Small | Hanken Grotesk | 0.875rem / 400 |
| Eyebrow | Hanken Grotesk | 0.875rem / 600, uppercase, tracked 0.12em |
| Mono | DM Mono | 0.75rem / 500 — tags, repo names, badges |

- Headlines use `font-display`, upright, in `primary` on light surfaces and
  white on navy. Do not italicise them.
- Buttons and navigation are sentence case, not uppercase.
- **Nothing below 12px (`text-xs`).** globals.css contains a temporary shim that
  lifts older `text-[9px]`–`text-[11px]` classes to 12px; do not add new ones.
- Headlines must wrap. Do not use `whitespace-nowrap` on headings.

## Shape, surface, motion

- Radius is small: 3px for badges (`rounded-sm`), 4px for buttons, inputs and
  cards (`rounded-md`), 6px for large panels (`rounded-lg`).
- Cards are white with a 1px border and a soft navy-tinted shadow. Clickable
  cards darken the border to navy and lift the shadow on hover.
- The angled panel (`.slant-left`) is for hero bands only, in gold on navy.
- Transitions are 150ms ease. Entrances use `animate-fade-up` (300ms), with
  50ms stagger. Nothing longer than 400ms, no bounce.
- Motion is disabled automatically for users who ask for reduced motion.

## Layout

- Page: `.app-shell` (max 1200px, 24px gutters on mobile, 48px on desktop).
- Text-heavy content: `.content-narrow` (max 800px).
- Design for 375px first, then check 768px and 1280px. No horizontal page
  scroll; wide tables scroll inside their own container.

## Components

Use the primitives in [components/ui/](components/ui/) and the shared layout
pieces in [components/layout/](components/layout/) before writing a one-off.

- **Button** — `primary` (navy), `secondary` (navy outline), `gold` (the one
  call-to-action), `inverse` (on navy), `danger`; sizes `compact` (32px),
  `default` (36px), `hero` (44px). All grow to 44px on touch devices. One
  primary or gold button per view.
- **Input / Textarea / Select / Checkbox** — `border-control` boundary, 40px
  tall. Every field has a visible `<Label>` tied to it with `htmlFor`.
- **Card** — `.card`; add `interactive` only when the whole card is clickable.
- **Badge** — mono, uppercase, 12px. Tones map to the semantic colours.
- **Table** — horizontal rules only, row hover in `surface-muted`.
- **Navigation** — fixed navy header, 64px, white links, active link has a 3px
  `gold-light` underline.

## Accessibility baseline

- Keyboard focus is a 2px `primary` outline, applied globally; on navy add
  `focus-visible:outline-white`. Never add `outline-none` without supplying an
  equally visible replacement.
- Everything that works with a mouse works with a keyboard, in a sensible order.
- Icon-only buttons have an `aria-label`. Decorative icons are `aria-hidden`.
- Content that changes without a page load (results arriving, errors, "saved")
  is announced through an `aria-live` region.
- Touch targets are at least 44px on touch devices.

## Usability rules (Nielsen's ten)

Each rule is a requirement for every screen, and the checklist used in review.

1. **Show system status.** Every request shows a skeleton or progress text
   within 100ms, and says when it has finished or failed. Streaming output
   shows what is happening now.
2. **Speak the student's language.** No internal names (`enrich`, `sweep`) or
   developer text in the interface. Dates, currency and places in Singapore
   conventions.
3. **Give control and a way out.** Anything that takes more than a moment can
   be cancelled. Every delete can be undone. Back never loses entered data.
4. **Be consistent.** Same word, same component and same position for the same
   thing on every page. Tokens and primitives only.
5. **Prevent errors.** Validate as the student types. Disable a button only
   with a visible reason. Confirm before anything destructive or irreversible.
6. **Show, don't make them remember.** The active profile and target role stay
   visible. Offer recent searches and saved filters instead of blank fields.
7. **Serve novices and experts.** Sensible defaults for first use; keyboard
   shortcuts and shareable URLs for repeat use.
8. **Keep it minimal.** One primary action per view. Secondary detail goes
   behind a disclosure. If removing something loses nothing, remove it.
9. **Help recovery from errors.** Say what happened in plain words, what the
   student can do, and offer a retry. Never show stack traces, env variable
   names or status codes.
10. **Offer help in place.** Empty states explain what the page is for and what
    to do first. Hints sit next to the thing they explain.

## AI and agent output

- Label generated content as generated, and show its sources.
- Show an agent's steps as it works, with a stop control.
- An agent proposes; the student approves before anything is saved, sent or
  submitted on their behalf.
- Keep a history of what an agent did, with undo where possible.

## Avoid

- Hex values, inline colour styles, or new one-off badge styles
- Radii above 8px, heavy shadows, gradients, glass effects
- Emoji as interface elements
- Spinners where a skeleton would show the shape of what is coming
- Text below 12px, or grey text lighter than `ink-muted`
