# Our Own Universe redesign

## Existing application audit

The app is a Next.js 16 / React 19 client application. Its homepage owns shared state and talks directly to Supabase; the home components receive existing records and callbacks. Tailwind CSS, Framer Motion, Lucide, and canvas-confetti were already installed. No application dependency was added.

The redesign retains these data contracts:

| Feature | Existing persistence / integration | Presentation |
| --- | --- | --- |
| Quang / Linh identity | `localStorage.user_name` | First-visit chooser; switch identity from menu |
| Relationship time | Elapsed time since 15 September 2025 | Live days, hours, minutes, seconds; midnight start at UTC+07:00 |
| Mood | `moods`, row 1; `mood_logs`; real-time updates | Five clouds preserve 0/25/50/75/100; expandable 0–100 slider |
| Hugs | `global_hug_channel` broadcast and presence; activity records | Heart button, cats, queued effects, online indicators; pointer and keyboard hold/release |
| Diary | `diary_entries`; author, entry date, day number, mood tag, reactions | Latest two entries; expandable composer and complete searchable, filtered, paginated journal |
| Goals | `bucket_list`; creator and completion state; real-time changes | First three goals on a path; expand all, add, complete, delete, clear completed |
| Memories | `memories`; `memories_assets` storage; real-time changes | Horizontal Polaroids, detail dialog, search, load more, edit/delete, image/audio uploads and playback |
| Handwritten letters | `love_notes` private storage and signed URLs; expiration/seen behavior; `send-push` | Expandable secondary view and existing drawing composer |
| Activity | `mood_logs` with real-time inserts | Expandable history accessible through the menu |
| Notifications | Existing service worker, VAPID subscription, `push_subscriptions`, `send-push` | Menu subscription action; service-worker registration failures are caught |
| Background music | Existing audio URL and audio-cache service worker | Accessible corner control, off until selected |

No database migrations, backend functions, API contracts, credentials, existing records, or storage files were changed. Homepage limits affect rendering only; full record arrays and existing subscriptions are retained. Real records are displayed directly. Empty collections show invitations to add content.

## Implementation

- Seven scenes in document flow, with SVG/CSS scenery and three separate transparent character assets. See [asset prompts and paths](illustration-assets.md).
- Local Mali/Nunito fonts, responsive 360px–1440px layouts, safe-area spacing, browser zoom enabled, keyboard focus outlines, labeled controls, and reduced-motion support.
- Homepage previews expand into existing management experiences instead of introducing routes or replacing data services.
- Dialogs and sheets manage focus and Escape dismissal. Memory and letter sheets render through portals above decorative stacking contexts.
- Completing a goal updates immediately, uses the existing Supabase update, and restores the original state on an error. Saving a memory edit closes its sheet; cancelling clears its pending upload.

## Verification

Use `npm.cmd run dev` on PowerShell (or `npm run dev` in another shell). Application checks are `npm.cmd run lint`, `node node_modules/typescript/bin/tsc --noEmit`, and `npm.cmd run build`.

Browser verification uses temporary Playwright and axe installations under ignored `.tmp/qa`; it does not change application dependencies. Synthetic Supabase HTTP and WebSocket responses exercise the real UI callbacks without modifying the live database. The test fixture includes 24 diary entries, 11 goals, image/audio/text memories, long text, and two browser pages for Quang/Linh hug synchronization.

Screenshots are saved locally under `.tmp/screenshots` for 360, 375, 390, 430, 768, and 1440 pixels. The local verification script is `.tmp/verify-universe.cjs`; the empty-state accessibility check is `.tmp/accessibility.cjs`. These temporary QA files are not application code.

Live push delivery, physical-device haptics, and two actual devices connected to the production Supabase project require device-level verification. Browser tests simulate those server contracts and preserve the existing integrations.

Final results: production build, TypeScript, lint, and `git diff --check` passed. All 48 browser assertions passed, including handwritten-letter upload/recipient handling, deletion, identity switching, and reduced motion. No horizontal overflow at any of the six requested widths; no browser runtime errors; no axe WCAG A/AA violations in the checked empty and populated views. The checked mobile controls met the 44px touch-target requirement.
