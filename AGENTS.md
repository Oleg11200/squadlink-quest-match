<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## TeamFinder rules
- Signed-in pages live under `src/routes/_authenticated/`; tabbed pages (with the bottom nav) under `_authenticated/_app/`, which also redirects players without a profile to `/onboarding`. Why: one gate for sign-in, one for onboarding.
- Data is read and written from the browser with the Supabase client plus React Query (`src/lib/queries.ts`); access is enforced by RLS, not by server functions. Why: every table is per-user and RLS-scoped.
- Matches are created only by the `handle_swipe` database trigger; clients never insert into `matches`. Why: a mutual Team Up must not be forgeable.
- Contact IDs (Discord/Steam/game ID) live in `profile_contacts`, readable only by the owner and matched players; never add them to `profiles`. Why: profiles are visible to every signed-in player.
- The `avatars` bucket is private (public buckets are blocked in this workspace); `profiles.avatar_url` stores the storage path and `PlayerAvatar` resolves a signed URL. Why: a raw path is not a loadable URL.
- Design tokens only (`src/styles.css`): neon cyan `primary`, `neon-pink`, `neon-lime`, utilities `bg-neon`, `text-neon`, `bg-arena`. The app is dark-only. Why: consistent neon look.
- PWA is manifest-only (`public/manifest.webmanifest` + icons); no service worker unless offline use is requested. Why: service workers break previews.
- Live updates go through `useTableInserts` (`src/hooks/use-table-inserts.ts`). Why: one place owns channel naming and cleanup.
