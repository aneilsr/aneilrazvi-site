# Runbook: shipping and verifying aneilrazvi.com

How Claude (or anyone) ships changes to this site and proves they work. Written 2 Nov 2026 after the photo-hero, color-logo and SEO/GEO passes.
The log of what shipped lives in CHANGELOG.md. Accounts and logins live in Aneil's ACCOUNTS.md, not here.

## Where things are
- Repo: this folder on Aneil's Mac (`~/Claude projects/aneilrazvi-site-v2`), GitHub `aneilsr/aneilrazvi-site`. Push to `main` deploys on Vercel.
- Vercel: project `aneilrazvi-portfolio`, team `cubby1`. A deploy takes about a minute.
- HTML files are the source of truth. There is no page generator anymore: `scripts/build_cases.py`, `scripts/seo_inject.py`
  and `_source/linkedin-import/site_files.py` are retired and refuse to run without `--force`.
- Styles: `assets/v3/v3.css` (shared), `cases.css` (case studies), `pages.css` (About and others), `more.css` (portfolio and others).
- Not deployed: `*.md`, `_source/`, `scripts/`, `_to_delete/` (see `.vercelignore`). `_to_delete/` is also gitignored: use it for scratch.

## Ship a change
1. Edit the files. Keep CHANGELOG.md updated in the same commit (newest first, with proof).
2. Preview locally: `bash scripts/preview.sh cubby about` (screenshots land in `_to_delete/preview/`).
3. Commit and push from the Mac. Claude does this through the Mac's shell, since the Linux file bridge cannot push.
4. Wait for the Vercel deploy to be READY, then verify on the live site with curl (pages 200, new assets 200, new CSS rule present).
   The first check right after READY can still be cached. Re-run once before calling it broken.
5. Ping search engines: `bash scripts/indexnow.sh /page.html /other-page.html`.

## New blog post (weekly, after the Tuesday issue goes out)
1. Find the new pulse URL on the newsletter page (linkedin.com/newsletters/building-in-the-open-7488094002198753281/), save the logged-out HTML to `_source/linkedin-import/raw/`.
2. Add its POSTS entry in `_source/linkedin-import/build.py` (slug, label, cover, dek and meta_desc from `schedule.json`), then
   `cd _source/linkedin-import && python3 build.py raw ../../_to_delete/bb && python3 v3ify.py ../../_to_delete/bb/blog ../../_to_delete/bb/v3`.
3. Copy `_to_delete/bb/v3/*.html` to `blog/`, and `feed.xml`, `llms-full.txt` to the root. Diff the old pages: only link lists should change.
4. `python3 scripts/blog_sync.py _to_delete/bb` updates blog.html, index.html, llms.txt and sitemap.xml. Then the usual ship loop and IndexNow.
5. When `blog_sync.py` says "nothing scheduled", the next batch of issues needs adding to `schedule.json`.
Talks: the "Talks and conversations" strip on blog.html is hand-kept (4 cards, newest first, covers in assets/talks/ at 800x450); add new talks to speaking.html first.

## SEO and GEO
- Audit everything: `python3 scripts/seo_audit.py` (titles, descriptions, canonicals, Open Graph, JSON-LD, H1s, alts, sitemap, links).
  Expected noise: build/* pages report "canon"/"not in sitemap" (they are canonical without .html), and links to build/* look broken
  to the script but are served by vercel.json rewrites.
- Rules the site follows: titles under 60 to 65 characters with keywords first and " | Aneil Razvi" last; descriptions 120 to 160;
  og:description and twitter:description match the meta description; share images 1200x630 (case studies use assets/og/og-<page>.jpg).
- Structured data is hand-written JSON-LD in each page head. Person @id is https://aneilrazvi.com/#aneil.
- sitemap.xml and llms.txt are hand-maintained. Update lastmod for every page you change, and add new pages and posts by hand.
- robots.txt welcomes AI crawlers. llms.txt and llms-full.txt are what AI engines read: keep facts (dates, prices, URLs) current.
- Google Search Console: property https://aneilrazvi.com/ (URL prefix). Sitemaps > submit `sitemap.xml`;
  URL inspection (search box at the top) > Request indexing for the most important changed pages. Google limits requests per day.
- After sharing on LinkedIn for the first time after a change, run the URL through linkedin.com/post-inspector to refresh the preview.

## Copy rules
- Cubby is a "passion project" (Aneil, 5 Nov 2026; it used to say "personal project"): designed and shipped solo using AI-assisted tools. No coding claims.
- No years-of-experience claims. No em dashes.
- `_source/linkedin-import/build.py` applies these rules to blog posts on re-import; keep its replacements in step with this list.

## Speaker packet
- `assets/speaking/aneil-razvi-speaker-packet.pdf`, linked from Speaking > Booking at a glance and from llms.txt.
- Source `_source/speaker-packet/speaker-packet.html`; render on the Mac with `bash _source/speaker-packet/render.sh` (Google Fonts need the Mac).
- When speaking.html changes (talks, appearances, bios), update the packet in the same push. Check every page still fits on one letter page.
- macOS Preview draws CSS masks and repeating-gradient patterns with seams. Keep those out of the packet; bake effects into images
  (the cover is `make_cover.py` -> `cover-hero.jpg`). render.sh also writes `_to_delete/packet/cover-coregraphics.png` with sips,
  which uses Preview's renderer: look at it before shipping.

## Case-study and About heroes
- Pattern: `<section class="cs2-hero csx-heroph" style="--hero:url('/assets/work/<page>-hero.jpg');--hero-pos:62% 40%;--logo-h:40px">`
  followed by `.ph`, `.shade`, `.gridov`, then the copy column. The client logo sits at the top of the copy column in `.csx-logo`.
- Photos: 2400x1350, subject in the right half, no text baked in, about 300 KB. Mirror the photo if the subject is on the left.
- Logos: white versions get a white filter automatically. Color logos use `class="keep-color"`. Files in assets/logos/*-color.*.
- About uses the same layers in `.abx-heroph` (pages.css).

## Lead forms
- maturity.html, readiness.html and the Build list panel post to api/lead.js. Rows go to Supabase (project job-search-hq, table leads).
  Emails go out through Resend from hi@aneilrazvi.com: one to the visitor, one notice to hi@.
- hi@ is a Google Workspace inbox that forwards to Aneil's Gmail. Gmail can silently drop a forwarded copy, so the hi@ inbox is
  the source of truth for lead notices. Resend > Emails shows whether a message was delivered.
- To test: submit with aneilsr+sitetest@gmail.com and the name "Claude Test", check both inboxes and the leads row, then delete the row.
