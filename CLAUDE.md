# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Marketing/menu website for Benúla (a café), built with Next.js 13 (Pages Router) + Chakra UI, with content managed in Sanity v3. The Sanity Studio is embedded in the app at `/studio`. All user-facing copy, route names, and Studio field titles are in Spanish (mostly lowercase by design).

## Commands

```bash
npm run dev     # dev server on http://localhost:3000 (Studio at /studio)
npm run build   # production build — also the de facto type check
npm run lint    # next lint (eslint-config-next)
```

There is no test suite. Deployment is on Vercel.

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

- Chakra UI is the primary styling system (theme with custom breakpoints in `pages/_app.tsx`; responsive props use array syntax like `fontSize={["16px", "20px"]}`). Radix primitives (Tabs, Accordion, Collapsible) are used for behavior, wrapped with Chakra components via `asChild`. Embla powers carousels.
- Colors are inline hex values (brand reds like `#81191A` / `#7C1819`, cream `#F8EFDE`) rather than theme tokens.
- `components/` and `sections/` each have a barrel `index.ts`; import via `@/components` / `@/sections` (the `@/*` alias maps to the repo root). Every page wraps content in `<Layout title="... | Benúla">`.

## Repo hygiene

`dev-backup.tar.gz`, `production.tar.gz` (~250MB), and `development-backup.ndjson` in the root are untracked Sanity dataset exports — never commit them.
