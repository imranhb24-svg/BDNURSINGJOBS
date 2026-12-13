# MCQ Upgrade Progress — COMPLETE (code), pending local build + SQL run

## Done
- [x] supabase/mcq_upgrade.sql (additive, idempotent; run after mcq_exams.sql)
- [x] app/lib/mcq.ts (TYPE_LABEL, fmtDur, forbidden error text)
- [x] app/mcq/ExamClient.tsx (type filter, mark-for-review, clear answer, save status, keyboard, report, history)
- [x] app/admin/mcq/McqAdmin.tsx (exam types, topics, question bank tab, add-from-bank, per-question stats)

## Not done / needs you
- Sandbox has no network: `npm install` hangs, so `npm run build` was NOT run here. Typecheck was done with tsc against stub React types (0 errors).
- Run `supabase/mcq_upgrade.sql` in Supabase SQL Editor, then `npm install && npm run build` locally.
- SQL could not be executed here (no Postgres); test it on a staging project first.

## Round 2 (UI update) — done
- Noto Sans Bengali scoped to .mq-root (exam/result pages) and MCQ admin; Hind Siliguri removed from MCQ files.
- Exam page: all questions in one compact vertical list; palette/prev/next removed; mark/clear/save/timer/submit kept.
- Result page: compact hero (78px ring), compact stat grid, tighter review. No SQL changes.
- part1/jobs/news/admin/sql done; remaining: ExamClient (result card, deep link, back, compact opts)

## Round 3 — 8-item update: DONE (code). Needs: run supabase/site_updates.sql, then build locally.

## Round 4 — 6-item update: DONE (code)
Noto Sans Bengali global; unified search (/api/search, /search, navbar modal, hero dropdown); OrgLogo job cards; compact job details + NewsImage fallback; ShareBar replaces CopyLink; compact footer.
Needs: run supabase/site_updates.sql (adds jobs.logo_url), then `npm run build` locally.

## Round 5 — Advertisement system
Run supabase/ad_system.sql (also in supabase/migrations/). Admin: /admin/ads. Public: components/AdZone.tsx via ManagedAdSlot (positions: top_banner, home_middle, list_inline, detail_inline, footer_banner). AdSense: off until enabled in admin; /ads.txt auto-generated.

## Round 6 — Layout/SEO/MCQ update: DONE (code)
Full-width + compact spacing; MCQ list: "আমার আগের পরীক্ষা" removed, card order (series → subject → category); exam page: info block + compact sticky timer, compact options; news vertical stack; dynamic SEO (pageMeta/itemMeta in lib/seo.ts, server-rendered) for all pages incl. /mcq?id=; admin SEO fields (site settings, content forms, MCQ exams). Run supabase/seo_update.sql. Exam Result Card (.mq-card) untouched.

## Round 7 — fonts/SEO: Hind Siliguri compact body font (result card keeps Noto), homepage share image public/og-default.png, tagline/logo/canonical in admin SEO, JSON-LD, news fallback neutral. Run supabase/seo_update.sql again (adds canonical_url).

## Round 7 — Font + Exam share preview: DONE (code)
- Only font site-wide: SolaimanLipi (public/fonts, self-hosted woff2 + ttf). All Google Fonts (Hind Siliguri, Noto Sans Bengali, Inter, Georgia) removed, incl. admin, MCQ, result card.
- Exam link preview: /mcq?id=N is server-rendered (Cloudflare Worker) with exam title, subject, course, time, total questions from Supabase (examMeta in app/lib/seo.ts) + OG/Twitter tags + canonical.
- Per-exam share image: /api/exam-og/[id] (PNG 1200x630, SolaimanLipi). A custom "share_image_url" set in admin overrides it.
- Run supabase/exam_share.sql once (adds exams.course_name, get_exam_share_meta RPC). Admin > MCQ > exam form has a new "কোর্সের নাম" field.
- After deploy, refresh the cache once at developers.facebook.com/tools/debug for already-shared links.
