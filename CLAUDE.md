# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Mugenime is an Indonesian-language anime streaming/download and comic (komik) reading site: Next.js 16 App Router, React 19, Tailwind v4, shadcn/ui, Supabase. The catalogue comes from third-party APIs; Supabase holds only accounts and community data. Before changing UI, read `docs/brand-guideline.md`. `README.md` predates the komik section and user accounts, so trust the code over its route list and feature descriptions.

## Commands

Use pnpm (pinned in `packageManager`).

**The anime API allows 30 requests per minute and bans permanently after three warnings.** Never crawl it, loop over it, load-test it or call it from a test. Develop, build and test against the mock; use `pnpm dev` or `pnpm build` only when the real data matters.

```bash
pnpm dev:mock    # app on 127.0.0.1:3210, every upstream and Supabase faked on :4010
pnpm build:mock  # production build into .next-mock
pnpm test        # Vitest: tests/unit
pnpm test:e2e    # Playwright: desktop Chrome, Pixel, iPhone WebKit. Needs build:mock first
pnpm typecheck
pnpm lint
```

- Stop `dev:mock` before `build:mock`: both write `.next-mock`. Playwright starts the app itself, or reuses one already on port 3210.
- The mock (`tests/mock/`) replays recorded responses. Slug `gagal` answers 500, unknown slugs 404, and `GET :4010/__requests` lists the upstream calls received, which is how to check that a page did not start making more of them. It fakes logins too (`login()` in `tests/e2e/fixtures.ts`).
- `pages.spec.ts` checks every page for horizontal overflow, console errors and WCAG 2.2 AA (axe) in both themes. Add new pages to its list.
- Lint errors remain only in the comic files, so any elsewhere are yours.

`.env.example` lists the variables the app needs.

## Catalogue data

| Layer | Holds |
| --- | --- |
| `lib/catalogue.ts` | One function per anime/batch endpoint (`getHome`, `getAnimeDetail`, `getEpisode`, `searchAnime`…) and its cache age. Pages call these |
| `lib/api.ts` | The three fetchers: `fetchAnime` (unwraps `data`, merges `pagination`), `fetchKS` and `fetchKomik` (both raw JSON, so read `response.data` for comics) |
| `lib/upstream/` | `client.ts`: cache, in-flight dedupe, stale data on failure. `limiter.ts`: the rate limit |

Types: `lib/types.ts` (anime), `lib/batchAnimeTypes.ts` (`KS_*`), `lib/komikTypes.ts`.

- Route every upstream call through these layers. The limiter allows 10 requests per minute **per server instance** (`ANIME_API_MAX_PER_MINUTE`, capped at 20) and stops for 5, 30, then 120 minutes after a 429, 403 or warning. It never retries. Several instances do not share the count. Every request that is really sent logs one `[api]` line (status, duration, address, and the reason when it fails); find them in the Vercel logs by searching `[api]`.
- `<Link>`s to catalogue pages use `prefetch={false}`, and typing in the search box only searches data the server already has (`suggestAction`): the cached A–Z index, home and schedule, plus `lib/titleBook.ts`, an in-memory record of posters and scores from responses that passed through. About a second after typing stops, the panel loads posters and batches once per keyword from `/api/search?auto=1` (two calls, cached for a day), but only if a saved title matches and the limiter has at least 6 free slots (`lib/fullSearch.ts`); otherwise a button remains. Do not add any other upstream call that a visitor triggers by hovering or typing.
- Finished anime and older episodes are cached much longer than ongoing ones: see `settled` in `lib/catalogue.ts`.
- `fetchKomik` sends `BYPASS_SECRET`, which exists only on the server. Client components reach it through the server actions in `app/actions.ts`.
- An upstream 404 calls `notFound()`, which throws. A `.catch(() => null)` swallows it, so wrap calls in `required(promise, message)` (essential data) or `optional(promise)` (degrades to `null`) instead.
- Slugs from the URL go through `toSegment` (`lib/slug.ts`), page numbers through `toPage`.

Page pattern: an async server component exports `revalidate`, loads through `required`/`optional`, and passes props to small client components. `app/error.tsx` renders the failure. JSON-LD goes through `toJsonLd`.

`/`, `/list-anime`, `/jadwal-anime` and `/komik` are prerendered, so `pnpm build` calls the live APIs and a dead anime API fails the deploy. `/komik` alone renders a maintenance notice instead of throwing, and recovers on the next revalidate once its API is back.

Listing pages share `components/pageHeader.tsx`, `animeGrid.tsx`, `pageSkeleton.tsx` and `pagination.tsx`. Server components pass the last one `pageUrlTemplate` (a string containing `{page}`), since functions cannot cross the server/client boundary.

Comic chapter URLs are `/komik/[slug]/chapter-<n>`; the page strips `chapter-` before calling the API. `components/toggleNavbar.tsx` recognises the reader by path depth and hides the navbar there.

## Supabase: accounts and community

Tables: `profiles` (with `role`: `user` | `admin` | `superadmin`), `comments`, `comment_votes`, `page_reactions`, `watch_history`; storage bucket `avatars`. The schema and RLS policies are not in this repo, so check them in the Supabase dashboard rather than inferring them from queries.

- `proxy.ts` (Next 16's name for middleware) refreshes the session on every request and forwards stray OAuth `?code=` params to `/auth/callback`. Google is the only login.
- Client components use `useAuth()` from `context/auth-context.tsx`, which merges the `profiles` row into the user. Server code uses `createClient(await cookies())` from `utils/supabase/server.ts` and authorises with `getUser()`.
- `services/comment-service.ts` runs in the browser and relies on RLS. `app/admin/actions.ts` uses the service-role client, which **bypasses RLS**, and server actions are publicly callable endpoints: each one must check the caller's role itself, as the existing ones do.
- The lines joining replies to their parent are CSS (`.thread` in `app/globals.css`) and depend on the avatar sizes in `commentItem.tsx`.
- `components/commentSection.tsx` is the entry point and loads the rest of `components/comments/` when scrolled near. `hooks/useComments.ts` holds the data, `lib/comments.ts` the threading.
- Comments are threaded by `CommentSection`'s `identifier` (stored as `page_slug`): the anime, batch or episode slug, `komik-<slug>`, `komik-<slug>-ch-<n>`, `general` (shared by `/` and `/komik`), or `report`. Changing an identifier orphans its existing comments.
- Comment content is untrusted Tiptap HTML: render it only through `sanitizeCommentHtml` (`lib/sanitizeComment.ts`). That filter allowlists exactly what `components/comments/commentEditor.tsx` can produce, so a new editor extension, tag, attribute or class must be added there too or it is stripped on display. A deleted comment that has replies is kept with the content `[DELETED_COMMENT]`.

For any Supabase work, read `.agents/skills/supabase/SKILL.md` first (auth, RLS, storage, security checklist). For SQL, schema or index work, also read `.agents/skills/supabase-postgres-best-practices/SKILL.md`.

## Local state: `lib/store.ts`

One persisted Zustand store (`mugenime-storage` in localStorage). Bookmarks are local-only for everyone; watch history goes to Supabase when logged in and to the store for guests. `useWatchHistory()` hides that difference, so read and write history only through it. The store sets `skipHydration`: gate output that reads it on `useStoreReady()`.

## Conventions

- Metadata goes through `pageMeta` (`lib/seo.ts`), which also fills the Discord, WhatsApp and X preview. Its image is drawn by `app/og/[...path]` from catalogue data or `lib/sharePages.ts`, never from text in the URL. Anime and episode pages use the poster itself (`posterImage`), because its host did not serve it to our server in production.
- Every indexable page exports its own Indonesian `title` (ending in `- Mugenime`) and `description`. A page without them silently inherits the home page's, which search engines treat as duplicates.
- User-facing text is Indonesian; toasts come from `sonner`.
- Components are camelCase files in `components/`; `components/ui/` is shadcn (new-york, zinc), added through its CLI.
- Customise the look in two places only: tokens in `app/globals.css` and the `cva` variants in `components/ui/`. No colour literals or `dark:` colour pairs in pages. There is no `tailwind.config`.
- Touch targets are at least 44×44 px, inputs at least 16 px, and nothing appears only on hover.
- `line-clamp-*` stops working when combined with `block`.
- New remote image hosts go in `images.remotePatterns` in `next.config.ts`.
