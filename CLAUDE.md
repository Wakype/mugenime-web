# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Mugenime is an Indonesian-language anime streaming/download and comic (komik) reading site: Next.js 16 App Router, React 19, Tailwind v4, shadcn/ui, Supabase. The catalogue comes from third-party APIs; Supabase holds only accounts and community data. `README.md` predates the komik section and user accounts, so trust the code over its route list and feature descriptions.

## Commands

Use pnpm (pinned in `packageManager`). `package-lock.json` is a leftover from project creation; `pnpm-lock.yaml` is the live lockfile.

```bash
pnpm dev                          # dev server
pnpm exec tsc --noEmit            # type check (clean)
pnpm lint                         # whole repo
pnpm exec eslint path/to/file.tsx # one file
pnpm build
```

There is no test suite. Verify with the type check, lint, and the running page. Lint already fails on existing code (mostly `react-hooks/set-state-in-effect` and unused vars), so judge a change by whether it adds problems to the files it touches.

`.env.example` is incomplete. The app also needs `NEXT_PUBLIC_MANGA_API`, `BYPASS_SECRET`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (or `..._PUBLISHABLE_KEY`) and `SUPABASE_SERVICE_ROLE_KEY`.

## Catalogue data: `lib/api.ts`

Three upstreams, each with its own fetcher, response shape and types file:

| Fetcher | Content | Returns | Types |
| --- | --- | --- | --- |
| `fetchAnime` | Series, episodes, genres, schedule | **Unwrapped** `data`, with `pagination` merged in | `lib/types.ts` |
| `fetchKS` | Batch downloads / movies (`/batch-anime`) | Raw JSON | `lib/batchAnimeTypes.ts` (`KS_*`) |
| `fetchKomik` | Comics | Raw JSON, so read `response.data` | `lib/komikTypes.ts` |

- The upstreams rate-limit. All three fetchers share one queue (3 concurrent, 50 ms spacing) and deduplicate in-flight URLs, so route every upstream call through them. For the same reason, `<Link>`s to catalogue pages use `prefetch={false}`.
- `revalidate: 1800` is spread after the caller's options, so a `next: { revalidate }` passed to a fetcher has no effect.
- `fetchKomik` sends `BYPASS_SECRET`, which exists only on the server. Client components reach it through the server actions in `app/actions.ts`.
- An upstream 404 calls `notFound()`, which throws. A `.catch(() => null)` on the fetcher swallows it, and the user sees the error page instead of the 404 page.

Page pattern: an async server component exports `revalidate`, catches the fetch to `null`, and throws an `Error` with an Indonesian message when the essential data is missing (rendered by `app/error.tsx`). Optional data degrades to `null`. Interactive parts live in a client component that receives the data as props (`app/watch/...` → `components/watchView.tsx`).

`/`, `/list-anime`, `/jadwal-anime` and `/komik` are prerendered, so `pnpm build` calls the live APIs and a dead anime API fails the deploy. `/komik` alone renders a maintenance notice instead of throwing, and recovers on the next revalidate once its API is back.

Listing pages share `components/pagination.tsx`. Server components pass it `pageUrlTemplate` (a string containing `{page}`), since functions cannot cross the server/client boundary.

Comic chapter URLs are `/komik/[slug]/chapter-<n>`; the page strips `chapter-` before calling the API. `components/toggleNavbar.tsx` recognises the reader by path depth and hides the navbar there.

## Supabase: accounts and community

Tables: `profiles` (with `role`: `user` | `admin` | `superadmin`), `comments`, `comment_votes`, `page_reactions`, `watch_history`; storage bucket `avatars`. The schema and RLS policies are not in this repo, so check them in the Supabase dashboard rather than inferring them from queries.

- `proxy.ts` (Next 16's name for middleware) refreshes the session on every request and forwards stray OAuth `?code=` params to `/auth/callback`. Google is the only login.
- Client components use `useAuth()` from `context/auth-context.tsx`, which merges the `profiles` row into the user. Server code uses `createClient(await cookies())` from `utils/supabase/server.ts` and authorises with `getUser()`.
- `services/comment-service.ts` runs in the browser and relies on RLS. `app/admin/actions.ts` uses the service-role client, which **bypasses RLS**, and server actions are publicly callable endpoints: each one must check the caller's role itself, as the existing ones do.
- Comments are threaded by `CommentSection`'s `identifier` (stored as `page_slug`): the anime, batch or episode slug, `komik-<slug>`, `komik-<slug>-ch-<n>`, `general` (shared by `/` and `/komik`), or `report`. Changing an identifier orphans its existing comments.
- Comment content is untrusted Tiptap HTML: render it only through `sanitizeCommentHtml` (`lib/sanitizeComment.ts`). That filter allowlists exactly what `components/commentEditor.tsx` can produce, so a new editor extension, tag, attribute or class must be added there too or it is stripped on display. A deleted comment that has replies is kept with the content `[DELETED_COMMENT]`.

For any Supabase work, read `.agents/skills/supabase/SKILL.md` first (auth, RLS, storage, security checklist). For SQL, schema or index work, also read `.agents/skills/supabase-postgres-best-practices/SKILL.md`.

## Local state: `lib/store.ts`

One persisted Zustand store (`mugenime-storage` in localStorage). Bookmarks are local-only for everyone; watch history goes to Supabase when logged in and to the store for guests, so history changes need both paths. The store sets `skipHydration`: a component reading it calls `useStore.persist.rehydrate()` in an effect and gates its output on a `mounted` flag.

## Conventions

- Every indexable page exports its own Indonesian `title` (ending in `- Mugenime`) and `description`. A page without them silently inherits the home page's, which search engines treat as duplicates.
- User-facing text is Indonesian; toasts come from `sonner`.
- Components are camelCase files in `components/`; `components/ui/` is shadcn (new-york, zinc).
- Colour through the theme tokens in `app/globals.css` (`bg-card`, `text-muted-foreground`, `text-primary`) so light and dark both work. There is no `tailwind.config`.
- New remote image hosts go in `images.remotePatterns` in `next.config.ts`.
