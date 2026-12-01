# SoferBox

SoferBox is a personal writing archive for poems, short stories and reflections. It is built with
SvelteKit and uses Contentful for published writing.

## Local development

Install dependencies and start the development server:

```sh
pnpm install
pnpm dev
```

Set the following server-side environment variables for local runtime and deployment so
content-backed pages can load:

- `CONTENTFUL_SPACE_ID`
- `CONTENTFUL_ACCESS_TOKEN`

The Contentful space should contain `poem`, `story` and `blog` content types with `title`, `slug`,
`excerpt` and rich-text `body` fields. Use a multi-line text or rich-text field for `excerpt` if you
want line and paragraph breaks preserved in previews. Stories and blogs can include an optional
`coverImage` or `cover` asset field for their featured image; the image description is used as its
alternative text.
If Contentful is misconfigured or temporarily unavailable, CMS-backed pages log the error on the
server and show an availability notice instead of returning an internal server error. Temporary
network failures, rate limits and Contentful server errors are retried once before showing that
notice.

## Comments

Comments use a private Supabase table; readers can submit a display name and comment without
creating an account or providing an email address. New comments stay pending until approved in the
Supabase dashboard. To configure comments:

1. Create a Supabase project and run [`supabase/comments.sql`](./supabase/comments.sql) in its SQL
   Editor.
2. Set `SUPABASE_URL` and `SUPABASE_SECRET_KEY` in the local environment and deployment
   environment. Use the Supabase project's Secret key; keep it server-side and never give it a
   `PUBLIC_` prefix.
3. In the Supabase table editor, change a comment's `status` from `pending` to `approved` to publish
   it, or to `rejected` to discard it.

The API validates comment lengths, checks same-origin submissions, and includes a hidden honeypot
field. Only approved comments are returned publicly; the database has row-level security enabled
and grants table access only to the server-side service role.

## Validation and production

```sh
pnpm check
pnpm build
pnpm preview
```

## Preview and release settings

The canonical public origin is set in `src/lib/site.ts`. Update that file and `static/robots.txt` if the production domain changes. Preview hosts are marked noindex. The dynamic sitemap and RSS feed depend on the published Contentful collections.

### Optional database-backed comment throttling

Before enabling it, run `supabase/comment-rate-limit.sql` in Supabase, configure a strong random server-only `COMMENT_RATE_LIMIT_SECRET` on the deployment, and schedule the documented expired-record deletion. This allows five submissions per ten minutes per pseudonymous fingerprint, shared across serverless instances. With no secret, the existing moderation and honeypot remain active; throttling is not enabled. Test on a preview database first. Never expose the secret or grant the rate-limit table to public roles.

## Diagnosing unavailable comments

Check the deployed `/api/comments/poems/hero` endpoint in a browser. An empty array is a healthy response when no comments have been approved. For a 503, open the Vercel function logs and look for the `[comments]` operation, HTTP status and safe database error code. Confirm the project URL and private `SUPABASE_SECRET_KEY` (or legacy `SUPABASE_SERVICE_ROLE_KEY`) are set for the correct Vercel environment, then confirm the comments migration has been applied and the table is exposed to the Data API with service-role grants. Never expose credentials in browser code or screenshots. If throttling is enabled, confirm its RPC migration and grants separately. Redeploy after environment variable updates.

## Optional editorial fields (Contentful)
For each existing writing content type (poem, story, blog), add these OPTIONAL fields in the Contentful content model:
- `audioRecording` — Media, one file; restrict to audio. Upload and publish the MP3 asset, attach it, then publish the entry. Use MP3 at 64–96 kbps mono for speech. No audio URL is attached to the player until a reader selects Play.
- `authorNote` — Long text or Rich text (displayed as plain text).
- `themes` — Short text, list (multiple values). Use consistent spelling for themes.
Existing entries remain valid and unchanged. Audio and author notes appear only when populated. The complete text remains available for accessibility; if a recording contains additional spoken material, include that material in the author note or body.
Full-text search runs server-side over the existing archive; body text is not copied into the browser archive payload. For a much larger archive replace this with indexed search. Saved writings are device-local. Focus mode hides secondary sections rather than changing the source text.

## Brand and verification
The shared Brand component and SVG favicon use a manuscript symbol, while retaining the original wordmark and palette. The old PNG remains a browser fallback. Design tokens live in src/app.css. Use Node 22+ and run pnpm test, pnpm check and pnpm build before release. The regression tests cover recommendation deduplication and image URL handling.

## Editorial identity refinement
The approved manuscript archive concept is implemented as a simplified, responsive SVG mark with a live serif wordmark and no underline. The archive now uses one full-text search field, collection filters, saved view and a compact sorting control. The article toolbar uses bookmark/focus buttons and incremental text-size controls instead of a native dropdown.

## Approved artwork
`static/brand/approved-master.png` is the source-derived, indexed PNG of the approved reference lockup. `pnpm brand:generate` creates cropped full-color, dark-background, icon, monochrome, favicon and share assets without substituting a font or redrawing the mark. Build and dev commands regenerate them. The dark variant recolors only dark lettering; the monochrome and favicon adapt colors and padding. The source is raster, not an original editable vector, and has been palette-compressed for transfer. Preserve its geometry. The archive uses a shared disclosure-based sort/theme picker with keyboard operation and escape/outside-click dismissal.

## Social previews
Featured Contentful images (`featuredImage`, `featureImage`, `coverImage`, `cover`, first usable image) take precedence on every individual writing. The shared SocialImage component outputs exactly one Open Graph image group, root URL before structured properties, plus Twitter image tags in SSR HTML. Contentful returns a 1200×630 JPEG using fit=pad, preserving the original composition; no cover uses `/brand/share-v2.png`, generated from the approved artwork. Preview hosts use their own fallback image URL for verification; canonical URLs remain public production URLs. Verify deployed article HTML and image responses, then refresh social platform caches where supported.
