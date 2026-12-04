# WISHORAA 3.0 – New Year Wishes

Next.js 14 · TypeScript · Tailwind · Supabase · Three.js · Framer Motion (no new dependencies compared with 2.0)

## What's new in Wishoraa
| Feature | Details |
|---|---|
| **Timed reveal** | Seal a greeting until New Year's midnight (sender's time zone) or any date within a year. Recipients see a live countdown; the message is kept on the server and is **not sent to the browser** until unlocked. Auto-refreshes when the countdown ends; "Remind me" adds a Google Calendar event. |
| **Open tracking** | Simple open counter shown on the share page (sender's own previews aren't counted; sealed greetings aren't counted). |
| **My Wishes** (`/my-wishes`) | Lists greetings created on this device with status, open count, unlock time, copy / WhatsApp / delete. |
| **Send a wish back** | Reveal screen button opens the creator with names swapped and the template pre-selected. |
| **12 templates** | Two per category (Romantic, Friendship, Family, Celebration, Elegant, Magical); music still follows the category automatically. |
| **Smarter ready-made messages** | 12 messages; suggestions adapt to the chosen relationship. |
| **More sharing** | WhatsApp, Telegram, SMS, Email, X, native share sheet. |
| **New Year countdown** | Live countdown on the home page. |
| **Deploy polish** | PWA manifest + icons, `robots.txt`, `sitemap.xml`, `/api/health` for uptime monitors. |

## 1. Local setup
```bash
npm install
cp .env.example .env.local        # fill in the three variables below
npm run dev                       # http://localhost:3000
npm run typecheck && npm run build
```
| Variable | Purpose |
|---|---|
| `SUPABASE_URL` | Supabase project URL (server only) |
| `SUPABASE_SERVICE_ROLE_KEY` | Service-role key (server only, never `NEXT_PUBLIC_`) |
| `NEXT_PUBLIC_SITE_URL` | Production origin, e.g. `https://wishora.app` – used for share links, Open Graph and metadata. Falls back to Vercel's production/preview URL if unset. |

If the Supabase variables are missing, the API answers 503 with a friendly message and pages show the generic error screen; details go to the server log only.

## 2. Database (Supabase → SQL Editor)
Run `supabase/schema.sql` once. It is idempotent: on a **new** project it creates everything; on an **existing** Wishora project it adds the music, timed-reveal and view-count columns, tombstones, reports and the rate-limit table/functions without touching existing rows. (`supabase/migrations/003_wishoraa_v3.sql` is the same file for migration tooling.) **The app will error until this has been run**, because it reads the new columns.
All tables have RLS enabled with no public policies and no grants for `anon`/`authenticated`; only server routes (service role) can read or write.
Reports land in the `reports` table – review them in the Supabase dashboard; delete the offending row in `greetings` to remove a greeting.

## 3. Audio
Six tracks in `public/audio/` (one per category, ids match `lib/music.ts`):
| File | Category | Identity |
|---|---|---|
| `velvet-candlelight.mp3` | Romantic | soft piano + strings, 72 BPM |
| `sunny-side-up.mp3` | Friendship | acoustic-guitar strum, upbeat, 112 BPM |
| `hearth-and-home.mp3` | Family | warm piano + gentle pad, 80 BPM |
| `midnight-countdown.mp3` | Celebration | festive beat, claps, bells, 128 BPM |
| `gilded-evening.mp3` | Elegant | sparse sophisticated piano + strings, 64 BPM |
| `stardust-bells.mp3` | Magical | ambient pads + magical bells, 60 BPM |

**Licensing / status:** these are *original, procedurally synthesised placeholder-grade tracks* created by `scripts/generate-audio.py` (no samples, no third-party material), released CC0. They are real, distinct and loop seamlessly, but they are simple synthesiser arrangements – **replace them with professionally produced or properly licensed music before a major launch** by dropping files with the same names into `public/audio/` (mp3, ~64–96 kbps mono, 30–60 s loopable). The create page only offers tracks whose file exists.
Regenerate: `python3 scripts/generate-audio.py` (needs numpy, scipy, ffmpeg).

## 4. Deploy to Vercel
1. Push to GitHub → Vercel → Import. Framework preset: Next.js (no overrides).
2. Settings → Environment Variables: add the three variables above (Production + Preview).
3. Deploy. Add your domain under Settings → Domains, set `NEXT_PUBLIC_SITE_URL` to it, redeploy.
4. Rate limiting is shared via Supabase and keyed on `x-vercel-forwarded-for` (set by Vercel). Behind a different proxy, the limiter uses one shared "unknown" bucket – adapt `lib/http.ts#clientIp`.

### Launch checklist
- [ ] `schema.sql` executed; env vars set; domain + `NEXT_PUBLIC_SITE_URL` set
- [ ] `npm run typecheck` and `npm run build` pass
- [ ] Create a greeting (silent) and one with music on a real iPhone and Android phone; open the link, tap, confirm audio starts only after the tap
- [ ] Share via WhatsApp; check the link preview (WhatsApp/X cache previews – use their debuggers to refresh)
- [ ] Delete from the success page; reopen link → "deleted" screen
- [ ] Create a greeting sealed for ~2 minutes ahead; open the link → countdown, then it unlocks by itself and the open counter on the share page goes up (open it from a different browser than the one that created it)
- [ ] Visit `/api/health`, `/robots.txt`, `/sitemap.xml` and add the site to your phone's home screen
- [ ] Review `/privacy` text and add a contact email for abuse reports if you want one

## 5. How it works
`/create` (optional `unlockAt`) → `POST /api/greetings` (4 KB streaming body limit, server-side validation, shared rate limit) → `/success/[slug]` (copy, WhatsApp, native share, delete) → `/w/[slug]` (intro → gift → reveal; music only after a tap). Automatic music is always resolved on the server from the template; manual picks are validated against the track list; silent greetings store `music_enabled=false`, mode and track `null`.

Timed greetings: `/w/[slug]` checks `unlock_at` on the server; while sealed it renders `LockedGift` with only sender, receiver, template and unlock time. `POST /api/greetings/[slug]/open` increments the counter through the `greeting_opened` function (ignored while sealed). `POST /api/greetings/status` powers My Wishes and never returns message text.
