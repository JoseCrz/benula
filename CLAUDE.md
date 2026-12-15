# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Marketing/menu website for Benúla (a café), built with Next.js 14 (Pages Router, React 18) + Tailwind CSS v4, with content managed in Sanity v3. The Sanity Studio is embedded in the app at `/studio`. All user-facing copy, route names, and Studio field titles are in Spanish (mostly lowercase by design).

TypeScript is pinned to 5.3.x on purpose: from TS 5.4 on, Sanity 3.7's types can't infer `defineField(...)` written inline inside `defineType({ fields: [...] })`, and the build fails.

## Commands

```bash
npm run dev     # dev server on http://localhost:3000 (Studio at /studio)
npm run build   # production build — also the de facto type check
npm run lint    # next lint (eslint-config-next)
npm run test:e2e        # Playwright: visual regression + smoke tests (see Testing)
```

Deployment is on Vercel.

Required env vars (see `.env.local.example`): `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET`, `NEXT_PUBLIC_SANITY_API_VERSION`, `SANITY_REVALIDATE_SECRET`. If the project ID is missing, `sanityClient` is `null` and every query helper returns an empty result instead of throwing — so a blank page locally usually means missing env vars.

## Architecture

### Data flow: Sanity → static pages → webhook revalidation

- Every page uses `getStaticProps` (and `getStaticPaths` with `fallback: "blocking"` for `[slug]` routes). There is **no time-based `revalidate`**; freshness relies entirely on on-demand ISR.
- `pages/api/revalidate.ts` is the Sanity webhook target. It verifies the signature with `SANITY_REVALIDATE_SECRET`, then maps the changed document's `_type` to the routes to revalidate (`dessert` → `/`, `/postre-del-mes`, every `/postre-del-mes/[slug]`; `menuItem` → `/`, `/menu`, every `/menu/[slug]`; `menuCategory` → `/menu`; anything else → `/`). **When adding a new page or document type that renders Sanity data, update `queryStaleRoutes` too**, or the page will never refresh in production.
- Page prop types come from `InferGetStaticPropsType<typeof getStaticProps>`, so the return types of query functions flow directly into components.

### `sanity/` layout

- `schemas/<type>/` — each file exports both the Studio schema (`xxxType` via `defineType`) **and** a hand-written TypeScript type (`Dessert`, `MenuItem`, `MenuCategory`, `StaffMember`). These are kept in sync manually; when changing a schema field, update the TS type alongside it. Register new schemas in `sanity.config.ts`.
- `queries/<type>/` — GROQ queries plus async fetch helpers (e.g. `getAllMenuItemSlugs`, `getMenuItemBySlug`). Each helper guards on `if (!sanityClient)`. Queries interpolate `xxxType.name` rather than hard-coding the `_type` string.
- `client/` — `createClient` with `useCdn: false`.
- `data/` — env-var constants. `utils/` — `urlForImage` (Sanity image URL builder; `cdn.sanity.io` is allowed in `next.config.js`) and `getDateString` (Spanish month formatting).
- `sanity.cli.ts` (untracked) hard-codes project `bro0yjuv` / dataset `production` for the Sanity CLI.

### Content model notes

- `menuCategory.categoryItems` is an array of references to **either** `menuItem` or `dessert`; the menu query dereferences them with `categoryItems[]->`. UI code discriminates on `item._type` (e.g. desserts may show `menuName` and link to `/postre-del-mes/...`; menu items link to `/menu/...` only when `hasDetailPage` is true).
- `menuItem` flags `isFeatured` / `isInCarousel` drive what appears on the home page.
- Category availability (`hasLimitedAvailability` + `availability.startTime/endTime` in 24h hours) is evaluated **client-side in a `useEffect`** in `pages/menu/index.tsx` so the static HTML isn't frozen to build-time hours. Keep that pattern for any time-dependent UI.

### UI

- Styling is **Tailwind CSS v4**, configured CSS-first in `styles/globals.css` (no `tailwind.config.*`; PostCSS via `postcss.config.mjs`). `@theme` there holds:
  - **Breakpoints** (defaults replaced): `sm` 576px, `md` 768px, `lg` 992px, `xl` 1200px, `2xl` 1400px.
  - **Color tokens** for every color the site uses (`brand` `#81191A`, `brand-bright`, `brand-dark`, `brand-deep`, `cream`, `snow`, …). Near-identical colors are separate tokens on purpose (e.g. three different brand reds); don't merge them without approving the visual change. Use a token, not a new hex literal; one-off translucent overlays/dividers use arbitrary `rgba(...)` values.
  - `font-system` (the system font stack that headings use; body text is Roboto from `next/font`, applied on `<main>` in `_app.tsx`), `shadow-header`, `shadow-focus`.
- The `@layer base` block in `globals.css` recreates the global styles Chakra UI used to inject (font smoothing, `kern`, body color `charcoal`, list bullets, `strong` = bold, buttons not lowercased, etc.) and `hover:` is redefined without Tailwind's `(hover: hover)` media query. The site was migrated from Chakra with pixel parity; keep these unless a visual change is approved.
- Headings use `font-system font-bold leading-[1.33] md:leading-[1.2]` plus an explicit `text-[…]` size. Raw `<button>`s that replaced Chakra's `Button` carry its default classes (gray `bg-button` / `hover:bg-button-hover` / `active:bg-button-active`, transparent 2px outline + `focus-visible:shadow-focus`).
- Sizes that were written in px stay as arbitrary px values (`text-[42px]`, `mt-[60px]`): spacing-scale classes are rem-based and would scale with the user's browser font size.
- Radix primitives (Tabs, Accordion, Collapsible) are used for behavior, with plain elements as children via `asChild`. Embla powers carousels.
- `cn()` (clsx + tailwind-merge) lives in `lib/utils.ts`.
- `components/` and `sections/` each have a barrel `index.ts`; import via `@/components` / `@/sections` (the `@/*` alias maps to the repo root). Every page wraps content in `<Layout title="... | Benúla">`.

## Testing

Playwright (Chromium only) lives in `e2e/`, configured in `playwright.config.ts`.

```bash
npm run test:e2e                                # everything
npx playwright test e2e/visual/menu.spec.ts     # one file
npx playwright test --project=mobile            # one viewport
npm run test:e2e:ui                             # UI mode
```

- The tests run against a **production build**, never `next dev`. The `webServer` runs `npm run build && npm run start -- -p 3100` with `NEXT_PUBLIC_SANITY_DATASET=development` (the frozen dataset; other vars come from `.env.local`). Each run therefore rebuilds the site, which takes about a minute.
- Locally, a server that is already running on port 3100 is **reused without rebuilding**. Stop it before trusting a run after code changes.
- Projects are viewports: `mobile` 390×844, `small` 600×900, `tablet` 1024×768, `desktop` 1440×900. `e2e/visual/**` runs on all four. `e2e/smoke.spec.ts` (status codes, titles, nav links, Studio boot, `/api/revalidate` 401) runs on `desktop` only.
- Determinism helpers are in `e2e/helpers.ts`. `openPage` freezes the clock (America/Mexico_City), forces lazy images to load, waits for fonts, images and blur placeholders, then scrolls back to the top. The footer year is masked. `/menu` is captured at 10h, 16h and 23h because category availability is time-dependent.
- Baselines are **not git-tracked**. They live in `temp/visual-baselines/` (git-ignored; set by `snapshotPathTemplate`), so they don't change with branch checkouts. `git clean -x` would delete them. Never commit them.
- **The baselines (`temp/visual-baselines/**/*.png`) are the source of truth for "the site looks the same". Never run `test:e2e:update` (or `--update-snapshots`) to make a failing test pass unless the user has approved that specific visual change.**
- The baselines were generated on macOS (`-darwin` suffix). Don't compare or regenerate them on another OS.
- **Nobody may edit the `development` Sanity dataset** while these baselines are in use: any content change breaks them.

## Code Style

**These conventions are mandatory.** Follow them exactly when writing or editing code in this repo. Treat any deviation as a defect.

Existing code predates these rules. Every file you **create or rewrite** must conform fully. In files you only touch, make the code you write conform. Don't restyle unrelated files just for style; it bloats diffs and reviews.

### Components: function declarations + named exports

Use a `function` declaration (not an arrow function assigned to `const`) and export it by **name**.

```tsx
// Good
export function Highlight({ children }: HighlightProps) {
  return <span>{children}</span>;
}

// Bad: arrow function expression
export const Highlight = ({ children }: HighlightProps) => <span>{children}</span>;

// Bad: default export
export default function Highlight(...) { ... }
```

Default exports are allowed only where the framework requires them:
- `pages/**` page components, `pages/_app.tsx`, `pages/_document.tsx`, and `pages/api/**` handlers. There is no `screens/` layer: page components live in their page file, next to `getStaticProps`/`getStaticPaths`, which must be exported from that file.
- Config files such as `sanity.config.ts` and `next.config.js`.

Other exceptions:
- `components/ui/` (once shadcn is added) holds shadcn-generated code. Keep shadcn's structure; don't restyle it.
- While on React 18, a component that needs a ref must use `forwardRef`, so it is a `const`. On React 19+, use a function declaration that takes `ref` as a regular prop.

Components are re-exported through the barrels `components/index.ts` and `sections/index.ts`; import from `@/components` / `@/sections`.

### Co-locate single-use SubComponents and utilities

If a SubComponent or helper is used by exactly one main Component (or page), **keep it in the same file**. Split it out only when its size or complexity genuinely warrants it. Example: `AccordionTrigger` in `pages/menu/index.tsx`.

### File ordering: main → SubComponents → Utils

Within a file:

1. The **main exported Component** comes first. In `pages/`, `getStaticPaths`/`getStaticProps` and the page props type (`InferGetStaticPropsType<typeof getStaticProps>`) go above the page component, followed by the page component itself.
2. **Local SubComponents** follow, in **order of usage** inside the main Component.
3. **Local utility functions** come last.
4. The SubComponents and Utils blocks each start with a banner comment of the exact form `// ======== <SectionName> ========`.

```tsx
export function DessertCard({ dessert }: DessertCardProps) {
  return (
    <article>
      <DessertHeader dessert={dessert} />
      <DessertBody dessert={dessert} />
      <span>{formatPrice(dessert.price)}</span>
    </article>
  );
}

// ======== SubComponents ========

function DessertHeader({ dessert }: DessertHeaderProps) { ... }

function DessertBody({ dessert }: DessertBodyProps) { ... }

// ======== Utils ========

function formatPrice(price: number) { ... }
```

### JSX prop conventions

**String props:** use plain `"…"` quotes. Use `{…}` only for actual JS expressions, such as arrays, numbers and conditionals.

```tsx
// Good
<Layout title="Menú | Benúla" />
<Button variant={isPrimary ? "primary" : "secondary"} />

// Bad: unnecessary expression container
<Layout title={"Menú | Benúla"} />
```

**Boolean props:** use JSX shorthand for true values.

```tsx
// Good
<Image priority />

// Bad
<Image priority={true} />
```

### Conditional rendering: `&&` instead of a ternary that returns `null`

Prefer `value && <Component />` over `value ? <Component /> : null`.

Exception: if the left side can be a falsy value that React still renders (notably `0` from `.length` or a number), use an explicit comparison. Never use `&&` with a raw number or a value whose type you're unsure of.

```tsx
// Good
{dessert.blogPost && <PortableText value={dessert.blogPost} />}
{items.length > 0 && <List items={items} />}

// Bad: renders "0" when empty
{items.length && <List items={items} />}

// Bad: ternary that returns null
{dessert.blogPost ? <PortableText value={dessert.blogPost} /> : null}
```

### Types: named type aliases, never inline

Define a named `type` alias for component props and any reused shape. Don't inline the type in the parameter list.

```tsx
// Good
type SectionProps = {
  children: React.ReactNode;
  className?: string;
};

export function Section({ children, className }: SectionProps) { ... }

// Bad
export function Section({ children, className }: { children: React.ReactNode; className?: string }) { ... }
```

### Tailwind: inline classNames; abstract only on real reuse

Keep Tailwind class strings inline on the element, even when they get long. Do **not** extract them to a variable, constant or `cva` recipe unless the exact same string is genuinely repeated in several places. **Prefer repetition over premature abstraction**: duplication is cheap, the wrong abstraction is expensive. Exception: shadcn components in `components/ui/` use `cva` by design.

```tsx
// Good: long but inline
<div className="flex flex-col items-center justify-center gap-4 rounded-2xl bg-cream p-6 sm:flex-row" />;

// Bad: extracted with no reuse to justify it
const cardClasses = "flex flex-col items-center justify-center gap-4 rounded-2xl bg-cream p-6 sm:flex-row";
<div className={cardClasses} />;
```

To **conditionally toggle, merge or extend** classes, including merging a `className` prop from a parent, always use `cn()` from `@/lib/utils`. Never concatenate Tailwind strings with `+` or template literals. That bypasses `tailwind-merge`'s conflict handling and lets duplicate or conflicting utilities through.

```tsx
// Good
<div className={cn("rounded-2xl p-6", isActive && "bg-brand-red", className)} />

// Bad: string concatenation
<div className={"rounded-2xl p-6 " + (isActive ? "bg-brand-red" : "")} />

// Bad: template literal
<div className={`rounded-2xl p-6 ${isActive ? "bg-brand-red" : ""}`} />
```

### Comments

Comment only what is hard to understand or impossible to infer from the code: why a magic pixel value exists, a workaround for a library bug, a timing constraint. Never restate what the code obviously does.

## Repo hygiene

`dev-backup.tar.gz`, `production.tar.gz` (~250MB), and `development-backup.ndjson` in the root are untracked Sanity dataset exports — never commit them.
