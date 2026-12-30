# Changelog

Newest first. One entry per shipped push, with the proof it works on production.

## 2026-12-30 · Home and contact cards: "looking for", no region on the websites card

Aneil: the design leadership card read like he was hiring ("it should be like looking for"), and "take out Dallas Fort Worth, I don't want to pigeonhole us."
- Home strip: "I'm looking for design leadership"; the Brand & Websites card no longer says "For Dallas-Fort Worth businesses."
- Contact: "Looking for a design leader or a speaker".

## 2026-12-30 · Menus split by visitor: Design Leadership and Brand & Websites

Aneil saw the menu swap on his phone (Work With Me, then Websites, replaced the menu under the top bar) and asked to re-architect it. He picked the name Brand & Websites, approved the mockups on 30 Dec, and said to change the website.
- Top menu on every page: Portfolio, Design Leadership, Brand & Websites, Speaking, Course, About, Blog, then Let's Talk. Home is the logo. Each section owns one menu and no page sits in two, so the swap cannot happen.
- Work With Me is renamed Design Leadership (title, og and twitter titles, breadcrumbs, eyebrow). Same address: work-with-me.html. A check of design leaders' own sites (Andy Budd, Andy Polaine, Tollady, Design Dept) found none using "Work with me"; each names the offer.
- Design Leadership menu: Engagements, Fractional head of design, Workshops, Design maturity, AI readiness, plus a Book a call button. Websites left it. If I Had AI Then moved to the Course menu.
- Brand & Websites menu label on the six websites pages.
- Home: a "What brings you here?" strip under the hero with two cards (hiring design leadership, or a brand or website for a business), plus links to the portfolio and the course. In-page tab 01 now reads Design leadership. The rest of the home page is unchanged.
- Contact: two paths above the booking card (hiring a leader or speaker, or a brand or website).
- Footer: Design leadership and Brand & Websites columns; v3.css footer grid now 5 columns (2 on phones).
- Blog generator (_source/linkedin-import/build.py NAV, v3ify.py) updated so rebuilds keep the new menu; a full rebuild matched all 29 live posts byte for byte.
- Every URL is unchanged, so links already sent (résumés, emails, LinkedIn) still work.
- sitemap.xml lastmod updated for home, work-with-me, workshops, fractional-head-of-design, contact.

## 2026-12-30 · Websites you own: six service pages, start form, articles linked

Aneil said on 29 Dec "Let's move forward with publishing this" for the website service pages designed in Figma (brand hub, page "Websites service pages (14 Dec)"), and to make every Four Doors article point to them.
- New websites/: index.html (overview), brand.html (brand + website for DFW, TechHive logo and Todd Stewart's quote), medical.html, how-it-works.html, whats-included.html, start.html. Light paper theme in assets/websites/websites.css; site nav, a "Websites you own" subnav and the v3 footer.
- Icons are real Lucide SVGs and Simple Icons marks, inline, so they stay sharp. Press logos (GitHub, Cloudflare, Google Workspace, Claude) and client logos in assets/websites/logos/.
- Copy is AI-agnostic per Aneil's Figma comments ("Your AI": Claude, ChatGPT, Gemini or Copilot, shown as name chips; OpenAI's brand page asks for words, not its logo). No prices for Aneil's work anywhere; What's included lists the providers' own running costs. Every call is a 30-minute call (cal.com/aneil-razvi/talk), the only matching event type.
- assets/websites/websites.js: cards reveal on scroll, the hero stack has a light parallax (off with reduced motion), and the start form posts to /api/lead with source "websites".
- api/lead.js: new "websites" branch. The visitor gets a short receipt; hi@ gets every answer ("Website lead: ...").
- vercel.json: clean paths /websites/brand, /medical, /how-it-works, /whats-included, /start. sitemap.xml: six URLs. llms.txt: a "Websites you own" section.
- Work With Me subnav on six pages gains "Websites".
- The five Four Doors posts each end with a line pointing to /websites/ or /websites/brand.html (Door 2's link moved off work-with-me.html). feed.xml and llms-full.txt rebuilt; blog_sync.py changed nothing else.

## 2026-12-30 · Blog: TechHive named in The Four Doors

Todd Stewart said yes on 29 Dec ("Absolutely") to naming TechHive and quoting him.
- blog/door-3-workflow.html: the client is now TechHive, with Todd's words as a blockquote, credited "Todd Stewart, TechHive's president".
- blog/four-doors.html: the Door 3 teaser names TechHive.
- feed.xml and llms-full.txt rebuilt. blog_sync.py: no other changes.

## 2026-12-30 · Blog: The Four Doors, a five-part series, published here first

Aneil asked on 30 Dec to put all five pieces on the site today, ahead of the LinkedIn release by the end of the year.

- New kind "doors" with the series name "The Four Doors" in _source/linkedin-import/build.py SERIES and scripts/blog_sync.py SERIES.
- Five local posts (bodies in _source/linkedin-import/local/): blog/four-doors.html (overview), blog/door-1-ai-product.html, blog/door-2-builder.html, blog/door-3-workflow.html, blog/door-4-experience-builder.html. The overview links each door; every door links back to the overview and on to the next.
- Covers in a new fourth cover family (slate ground): assets/newsletter/four-doors-00 to 04 *.jpg. Inline graphics: assets/blog/four-doors-infographic.png and door-1 to door-4 *.png, one per post, with alt text and captions.
- The other post pages: only link lists changed. feed.xml and llms-full.txt rebuilt. scripts/blog_sync.py updated blog.html (Latest is the overview), index.html, llms.txt and sitemap.xml (29 posts). A second run changed nothing.
- Door 3 keeps the client unnamed. Door 2 links to work-with-me.html until the brand + website page ships.

## 2026-12-22 · Blog: Issue no. 16 "The Boring Document That Makes Teams Fast" imported from LinkedIn

Weekly blog sync. The issue went live on LinkedIn on 22 Dec (pulse boring-document-makes-teams-fast-aneil-razvi-u8hrc).

- New blog/the-boring-document-that-makes-teams-fast.html, built from the logged-out LinkedIn page (raw HTML in _source/linkedin-import/raw/, POSTS entry in build.py, dek and meta description from schedule.json, cover assets/newsletter/16-the-boring-document.jpg).
- The other 23 post pages: only link lists changed. Meta tags and JSON-LD are identical on all 23.
- feed.xml and llms-full.txt rebuilt. scripts/blog_sync.py updated blog.html, index.html, llms.txt and sitemap.xml (24 posts, coming up: Thoughts no. 01). A second run changed nothing.

## 2026-12-19 · About: AIGA Dallas Mentor Match

Aneil asked on 19 Dec to add his AIGA Dallas Mentor Match mentoring to the site (he is listed as a mentor at dallas.aiga.org/mentor-match-2/ and has been matched with two mentees since October).
- about.html: Community credentials now lead with "AIGA Dallas Mentor Match" (linked to the program page) and the line "Mentor for designers moving into senior and lead roles". The "In the field" fact now reads "AIGA Dallas mentor · ADPList mentor" (he is a former AIGA DFW board member, which the Community list still says).
- assets/v3/pages.css: one rule so links in the credential cards inherit the text colour with a teal underline.
- llms.txt: "Who he is" says he mentors through AIGA Dallas Mentor Match and ADPList.
- sitemap.xml: about.html lastmod 2026-12-19.

## 2026-12-16 · Blog: Sidenote no. 08 "Cutting Design to Pay for AI Is a Fix That Fails"

Same-day ship. The sidenote went live on LinkedIn at 7:00 AM CT on 16 Dec (pulse cutting-design-pay-ai-fix-fails-aneil-razvi-lnzmc).

- New blog/cutting-design-to-pay-for-ai-is-a-fix-that-fails.html, built from the local body (_source/linkedin-import/local/, with the loop infographic /assets/blog/sidenote-08-fix-that-fails-loop.png) and the POSTS entry from _to_delete/sn08, with discuss= set to the live LinkedIn article. Cover assets/newsletter/sidenote-08-fix-that-fails.jpg.
- The logged-out LinkedIn page is saved in _source/linkedin-import/raw/ so the Tuesday sync does not import it a second time.
- v3ify.py now wraps only the cover figure in the zoom span (count=1). This post is the first with a second, inline figure; the output for every other post is unchanged.
- The other post pages: only link lists changed (Read more, You might also like, prev/next). feed.xml and llms-full.txt rebuilt. scripts/blog_sync.py updated blog.html, index.html, llms.txt and sitemap.xml; a second run changed nothing.

## 2026-12-15 · Blog: Issue no. 15 "Why Good Builders Delete Good Work" imported from LinkedIn

Weekly blog sync. The issue went live on LinkedIn on 15 Dec (pulse why-good-builders-delete-work-aneil-razvi-aqigc).

- New blog/why-good-builders-delete-good-work.html, built from the logged-out LinkedIn page (raw HTML in _source/linkedin-import/raw/, POSTS entry in build.py, dek and meta description from schedule.json, cover assets/newsletter/15-delete-good-work.jpg).
- The other 21 post pages: only link lists changed (Most popular, You might also like, Read more, prev/next). Meta tags and JSON-LD are identical on all 21.
- feed.xml and llms-full.txt rebuilt. scripts/blog_sync.py updated blog.html, index.html, llms.txt and sitemap.xml. A second run changed nothing.
- "The AI Was the Easy Part" is also on LinkedIn (9 Dec, pulse ai-easy-part-aneil-razvi-yynpf). Not imported: blog/the-ai-was-the-easy-part.html is already the fuller, hand-built version. Its raw page is saved in raw/ so the sync does not flag it again.

## 2026-12-08 · Newsletter: Sidenote no. 08 scheduled for 16 Dec, cover and loop infographic

Aneil said go on Sidenote no. 08 draft 2 on 8 Dec. LinkedIn edition scheduled for Wed 16 Dec, 7 AM (Thu 17 Dec already has trust post 2 at 8:30 AM).
- assets/newsletter/sidenote-08-fix-that-fails.jpg (1200x675): exported from the Figma brand hub, Newsletter covers page, frame "Sidenote 08 · A Fix That Fails".
- assets/blog/sidenote-08-fix-that-fails-loop.png (2400x1760): the loop infographic used inside the post (also in Figma as editable layers).
- blog.html: Sidenote no. 08 added to Coming up for Dec 16. schedule.json has the entry.
- The post page is local (site and LinkedIn the same day): _source/linkedin-import/local/cutting-design-to-pay-for-ai-is-a-fix-that-fails.html is ready; the POSTS entry and the raw LinkedIn page get added on 16 Dec so the Tuesday sync never imports it twice.

## 2026-12-08 · Blog: Issue no. 14 "Accessibility You're Not Allowed to Skip" imported from LinkedIn

Weekly blog sync. The issue went live on LinkedIn on 8 Dec (pulse accessibility-youre-allowed-skip-aneil-razvi-dwh2c).

- New blog/accessibility-youre-not-allowed-to-skip.html, built from the logged-out LinkedIn page (raw HTML in _source/linkedin-import/raw/, POSTS entry in build.py, dek and meta description from schedule.json, cover assets/newsletter/14-not-optional.jpg).
- The other 20 post pages: only the Most popular rail and prev/next links changed. Meta tags and JSON-LD are identical on all 20.
- feed.xml and llms-full.txt rebuilt. scripts/blog_sync.py updated blog.html (21 posts, Issue no. 14 as Latest, Coming up: Issue no. 15, Issue no. 16, Thoughts no. 01), index.html, llms.txt and sitemap.xml. A second run changed nothing.
- Build note: the Mac's /usr/bin/python3 has no bs4, so the build ran with beautifulsoup4 installed into the gitignored _to_delete/pylib via PYTHONPATH.

## 2026-12-08 · Newsletter: Thoughts no. 01 scheduled for 5 Jan, and a Thoughts cover style

Aneil approved "How to Prove Design Is Working" on 8 Dec (draft in the Résumé project, NEWSLETTER-STATUS-2026-12-08) as the first edition of the new Thoughts section.
- assets/newsletter/thoughts-01-prove-design.jpg (1200x675): the series template with a new fixed ground for Thoughts, #F6F2EA (warm paper), so it reads apart from the cool Sidenote ground. Graphic: four gauges labelled with the four measures. SVG source in assets/newsletter/_to_delete/svg/.
- _source/linkedin-import/schedule.json (local, _source is not tracked): Thoughts no. 01, 2027-01-05, kind "thoughts".
- scripts/blog_sync.py: "thoughts" and "learnings" series labels, so the new sections no longer fall back to "Writing".
- blog.html: Thoughts no. 01 added to Coming up. sitemap.xml: blog.html lastmod 2026-12-08.
- The post page itself is built from the LinkedIn import after it publishes on 5 Jan (RUNBOOK, New blog post).

## 2026-12-08 · Maturity read: book a call without giving an email first

PostHog showed a visitor finish the assessment on 8 Dec (blocker: "We cannot prove design is working"), skip the email, and read the portfolio for seven minutes. The only booking button sat behind the email step, so they never saw it.
- maturity.html: a "Book a free 30-minute call" line under the email ask in the results dock, visible before any email is given.
- Both booking links (before and after the email) now prefill the Cal.com notes with the result and the stated blocker, so the call starts from the answers.
- body.hasdock padding raised from 11rem to 12.5rem so the taller dock does not cover the last block.
- readiness.html is unchanged on purpose: it reads one person's own job, so a sales call is the wrong next step there.
- sitemap.xml: maturity.html lastmod 2026-12-08.

## 2026-12-08 · Blog: "The AI Was the Easy Part", the UT Dallas talk written out

Aneil gave the first hour of the last class in Dr. Rajiv Shah's IT and AI Strategy course at UT Dallas on 7 Dec and approved the written version on 8 Dec.
- New blog/the-ai-was-the-easy-part.html in the standard post layout (hero, listen box, body, topics, author, rail, read more). About 1,370 words: the three places trust lives (inside, outside, the offering), too little and too much trust for each, core value first with à la carte around it, the Intercom $0.99 proof point, three things to remember, and moments from the room with no names. BlogPosting JSON-LD with the talk as an Event in "about"; share image assets/og/og-the-ai-was-the-easy-part.jpg (1200x630).
- Images in assets/talks/utd-2026/: 8 slides rendered from the deck PDF (1600x900) and 4 stage photos Aneil chose (no student faces or printed names). Figure styles added inline on the page.
- blog.html: the talk is first in "Talks and conversations" (card assets/talks/utd-the-ai-was-the-easy-part.jpg, 800x450); the Ramblings ep. 177 card leaves the strip (it is still a blog post).
- speaking.html: a 7 Dec 2026 timeline item linking the talk.
- sitemap.xml (new URL; blog.html and speaking.html lastmod 2026-12-08) and llms.txt (talk added to the writing list).

## 2026-12-07 · Course area: one path in four parts, and a Choose your parts panel

Aneil approved the restructure from the Course Area Map (Résumé project, COURSE-STRUCTURE-2026-12-07): the four-part path is the only top level, every part gets a page, and the online course will drop into the same four parts.
- build.html is now the path-led front door (was the Overview); /build/path and /build/how-it-works redirect to it (308 in vercel.json), and the files are removed. build-v2.html is removed and redirects too.
- New part pages: build/sketch-and-test, build/build-with-ai, build/launch (Part 1 stays build/one-source-of-truth). Each: what you do, what you bring, what you leave with, ways in (live, online, 1:1) and the next part.
- Course menu everywhere: The path · 1 Vision · 2 Sketch & test · 3 Build with AI · 4 Launch · Teams · FAQ. If I Had AI Then moved to the Work With Me menu (its page now shows that menu; main nav marks Work With Me).
- assets/reserve.js v2, "Choose your parts": rows are Parts 2 to 4 with a format switch (live, at home, online, workshop), Part 1 points to the free kit, seat counters only for a live format with a date, entry-check nudges, a whole-path-online option ($397), and leads saved as part-format keys (m2-live, m3-online...) plus the older keys /api/lead already writes emails for. Old openers and hashes still work. v1 kept in _to_delete/.
- api/lead.js: labels for the new keys, a short "parts you picked, online" paragraph, "all four parts" wording, path links to build.html.
- One set of four documents: Paper to AI now says Vision, Decisions and Validation come from Part 1, Rules go in the instructions, and Backlog and Parking lot are Part 3 working files. FAQ and Teams say parts instead of steps.
- sitemap.xml, llms.txt updated. "Reserve a seat" labels are now "Choose your parts".

## 2026-12-07 · Summit VIP page: a way back after clicking around

Aneil found that once a VIP clicked anywhere off /build/summit-vip, nothing on the site led back to it (only the browser's Back button), because the page is unlisted on purpose.
- New assets/v3/vip-return.js. Opening the VIP page remembers it in that browser (localStorage key arz_summit_vip, wrapped in try/catch) until the offer ends (1 Feb 2027, midnight CT). After that, course pages show a "Your VIP offer" tab first in the course menu, and every other page shows a small "Back to your VIP offer" pill bottom left. Visitors who never opened the VIP page see nothing, so it stays unlisted (still noindex, still out of the sitemap).
- build/summit-vip.html: its course menu now has its own "Your VIP offer" tab marked current, styled like every other current tab (white text, gold underline). It was wrongly marking "The path" as the current page. The menu button on this page is now "Book Level Two, $47" (jumps to #level-two) instead of "See the path", so the loudest button keeps VIPs on the offer.
- The script is loaded after analytics.js on 54 pages (root, build/*, blog/*). build-v2.html and idea-map.html have no analytics tag and were left alone. _source/linkedin-import/build.py templates carry the tag so regenerated blog pages keep it.

## 2026-12-04 · Speaking: "Featured by" Go Fractional (Demo Day clip on LinkedIn)

Go Fractional posted a branded clip of Aneil's Demo Day segment on 4 Dec ("Spec-Driven Design: Know Your Guardrails"). Aneil asked for it on the site, with a screenshot showing other companies featuring him.

- speaking.html: new "Featured by" band (#featured-by) between the AIGA featured appearance and the talks timeline. Copy on the left, the screenshot on the right (stacks image-first under 900px), linking to the post. The 22 Oct Demo Day timeline item points to it.
- assets/speaking/featured-go-fractional-2026-12-04.jpg: 1104x1408 JPEG (about 160 KB), captured from LinkedIn's public embed of the post with headless Chrome at 2x, cropped above the reaction counts.
- build/cubby.html: "Out in public" line links the clip. llms.txt: the Demo Day appearance names the clip and the post URL.
- sitemap.xml: speaking.html and build/cubby lastmod 2026-12-04.

## 2026-12-04 · Fractional page: Field note 02, "Should we cut design to pay for AI?"

Aneil asked for the "cutting design to fund AI is a fix that fails" idea on the fractional page (4 Dec), using his version of the loop.
- fractional-head-of-design.html: new Field note 02 (anchor #cut-design), newest first above Field note 01. Cites the HBR piece
  (Benedict Sheppard, 2 Dec 2026) with a link, then a three-row loop figure (quick fix in weeks, what follows in quarters, the bill later),
  the trust angle, "pay for the cut twice", and First Look ($2,500) plus fractional as the way out. Figure stacks vertically under 560px.
- "Why AI products need a design lead" gains one line linking to #cut-design.
- FAQPage JSON-LD gains "Should a company cut design to pay for AI?" (JSON parsed clean). llms.txt fractional paragraph names Field note 02.
- sitemap.xml: fractional page lastmod 2026-12-04.
- Preview proof (Playwright, local server, cloud session): 1280px and 390px, no horizontal scroll, no page errors.

## 2026-12-01 · Blog catches up (4 posts), talks strip, and a sync script so it stays current

The blog had stopped at Sidenote 07 (11 Nov) while four pieces went out on LinkedIn, and Coming up still listed three of them.
- Imported through build.py and v3ify: Sidenote 04 "The Feature the Internet's Plumbing Wouldn't Allow" (10 Nov), Issue 12 "The First Feature I Didn't Think Of" (17 Nov),
  Issue 13 "How to See the Wires in a Demo" (24 Nov), Sidenote 05 "The One-Click Accessibility Fix I'll Never Use" (1 Dec). The 16 existing post pages
  were regenerated too; their only changes are prev/next and Read more links (diffed: no meta or JSON-LD changes).
- build.py: `meta_desc` override per post. Issue 10 uses it to keep its hand-fixed description (LinkedIn's own SEO line is clipped); the four new posts use their dek.
- New `scripts/blog_sync.py <build-out>`: rewrites the hand-kept blog surfaces from posts.json, i.e. blog.html (count, Latest, list, Coming up), index.html (three newest),
  llms.txt (Writing list) and sitemap.xml. Checked byte-identical to the live list, Latest feature and llms list on the old 16 posts before use; second run is a no-op.
- Coming up now comes from `_source/linkedin-import/schedule.json` (Issues 14 to 16; Sidenote 06 held until both stores approve Cubby) and carries data-date;
  a small script hides past dates in the browser and hides the box when it is empty.
- blog.html: "Talks and conversations" strip under the Latest feature (Visory, Abdul Haseeb Asif, Go Fractional Demo Day, ROADS 177) with YouTube cover art
  self-hosted in assets/talks/ (800x450), plus the Visory short "Stop Hiring Based on Résumés Alone". speaking.html: the Visory item links the short.

## 2026-12-01 · Speaking: The Visory Podcast episode

Tyler Hart sent the direct YouTube link on 1 Dec ("How to Turn AI Into Real Business Results | Aneil Razvi", Visory AI channel, recorded 3 Nov).
- speaking.html: new timeline item (Tue 3 Nov 2026, newest first), the FAQ answer "Does he do podcasts and panels?" (visible and JSON-LD) leads with it,
  and the appearances ItemList gains a PodcastEpisode at position 1 (no upload date claimed; YouTube watch page not readable from the session).
- llms.txt: Recent appearances leads with the episode. sitemap.xml: speaking.html lastmod 2026-12-01.

## 2026-11-27 · The path: four parts, the free kit, Cubby and Smooshdoku proof pages, teams by consult

Aneil approved the four-part path on 27 Nov (four parts in order, the hook, 1:1s at Parts 1, 3 and 4, "free kit" and
"1:1 setup session" on the site with Level One and Level Two kept for the summit) and asked for it on the site, with a page
each for Cubby and the games as proof, and teams moved to individual first plus a consult.
- New build/path.html (/build/path): the hub. Hero with the hook, the four parts as cards with prices and ways in, who starts
  where, the infographic (assets/course/the-path.jpg, 1600x1000, desktop only), proof cards, and a group consult callout.
- New build/one-source-of-truth.html (/build/one-source-of-truth, short link /kit via api/go.js, utm summit / partner):
  Part 1. The four documents, what is in the kit, an email form that posts to api/lead.js (source "kit") and shows the
  download at once (assets/kits/one-source-of-truth-level-one.zip, the 23 Nov Level One zip), the $190 1:1 AI Setup
  Session (cal.com/aneil-razvi/setup-session), and short questions.
- New build/summit-vip.html (/build/summit-vip): unlisted, noindex, not in the sitemap. Level One free plus the Level Two
  Setup Session at $47 (cal.com/aneil-razvi/level-two-vip, ten spots through 31 January).
- New build/cubby.html and build/smooshdoku.html: each product through the four parts. Cubby facts come from cubby.html;
  Smooshdoku facts from smooshdoku.com and smooshvalley.com (read 27 Nov). Image assets/work/smooshdoku-og.jpg is the
  site's own social card.
- api/lead.js: new "kit" branch. The visitor gets the download link and the next step ($190 setup, or $47 Level Two when
  the form is on the VIP page); hi@ gets "Kit download: email".
- build/teams.html: no fixed $9,500 workshop or team track any more. Everyone starts on the individual path; groups book a
  consult and get a proposal. Buttons say "Book a consult". The one-pager PDF links are removed because the PDF still
  shows $9,500 (needs a refresh before it goes back).
- Course subnav on build.html and every build/* page gains "The path". build.html gets a short path section above
  "Three ways in". New assets/v3/path.css for the path pages.
- Cal.com (27 Nov): payments run through Cal Pay, no Stripe needed. Setup session renamed "1:1 AI Setup Session",
  slug setup-session, $190; VIP event $47, bookable 27 Nov to 31 Jan, one upcoming booking per person. Refund if cancelled
  at least one business day ahead.
- sitemap.xml: four new URLs, lastmod 2026-11-27 on the course pages. llms.txt: the path, the kit, both proof pages, teams.
- Preview proof (Playwright, local server): all seven changed pages render with no script errors and no horizontal scroll
  at 1280px and 390px.

## 2026-11-20 · The build prompt: /build/paper-to-ai and the /paper-to-ai short link

The AI, Built On Paper build prompt, approved by Aneil 20 Nov, now has its own page. It is the QR target on the P-4 handout.
- New build/paper-to-ai.html (course subnav, dark course theme): how to use it in four steps, the full prompt with three Copy
  buttons, the five stages and what each gives you, where the documents go (Rules in Project instructions, the rest in files),
  seven follow-up lines with their own Copy buttons, and the credit line. Copy uses the Clipboard API with a hidden-textarea
  fallback for in-app browsers, announces "Copied" in an aria-live region, and sends a PostHog prompt_copied event.
- Preview proof (Playwright, local server): clicking Copy put exactly the approved 596-word prompt on the clipboard (diff clean);
  a follow-up line copied as written; no horizontal scroll at 390px on an iPhone 13 profile.
- vercel.json: /build/paper-to-ai serves the page; /paper-to-ai goes through api/go.js (counted in link_clicks), slug
  paper-to-ai, utm handout / qr / paper-to-ai.
- build/how-it-works.html step 6 links to the prompt. sitemap.xml: new URL, how-it-works lastmod 2026-11-20. llms.txt: the
  build prompt line under the course.
- JSON-LD: WebPage plus a CreativeWork for the prompt (author Aneil, free, "for your own project, please don't resell or republish").

## 2026-11-18 · Sidenote no. 07: LinkedIn link points at the live post

The LinkedIn post for "Follow It Past the Handoff" went live 18 Nov at 1:30 PM CT (urn:li:activity:7528902519981264898),
with the first comment linking back to the page.
- blog/follow-it-past-the-handoff.html: "Talk about it on LinkedIn" (action bar) and "Join the conversation on LinkedIn"
  (source line) now go to the post instead of the profile. Set via discuss= on the POSTS entry in
  _source/linkedin-import/build.py, rebuilt with build.py + v3ify.py; only this page was copied (two lines changed).

## 2026-11-17 · Fractional page: availability pill, contrast line, Field notes

From the BPW reel review (claude/REEL-BPW-FRACTIONAL-SITE-2026-11-17.md), items 2 and 3. Approved by Aneil 17 Nov.
- fractional-head-of-design.html hero: availability pill "Taking on one new client for January" above the eyebrow, and the
  contrast line "Most design leads stop at the screens. Most AI advisors stop at the slide deck. I do both: decide where AI
  belongs, then design how people trust it." above the definition.
- New Field notes section (#field-notes, on paper) before Questions: intro-call questions answered ungated. Note 01
  "How do you know a product has a trust problem?" comes from Aneil's own 5 Oct Slack answer about shadow systems.
- Jump nav: Field notes is 07, Questions is 08. FAQPage JSON-LD gains the note as an 8th Question.
- sitemap.xml: fractional-head-of-design.html lastmod 2026-11-17. llms.txt: January availability and the field notes link.

## 2026-11-16 · Speaking page: link the Go Fractional Demo Day recording

Andrea Gutierrez (Go Fractional Community Lead) OK'd linking the unlisted Demo Day recording on the speaking page (Slack DM,
16 Nov 2026).
- speaking.html: the Thu 22 Oct 2026 "Demo Day: Cubby" timeline title now links to Aneil's segment
  (https://youtu.be/TOJLUJs-Umw?t=2216, starts 36:56), plus a "Watch my segment" link and Go Fractional linked to gofractional.com.
- sitemap.xml: speaking.html lastmod 2026-11-16.
- llms.txt: the Demo Day appearance now names Cubby and links the recording of his segment.

## 2026-11-14 · nonPareil workshop photos and links

AI, Built On Paper ran at nonPareil in Plano on 13 Nov 2026 (session one of two). Two photos from Colleen Mier's LinkedIn
post (13 Nov) were pulled at full size (1152x1536), cropped to landscape and pixelated on every participant's face to match
the page's "faces are blurred" rule; Aneil's face is left clear. New assets: assets/work/workshop-nonpareil-room.jpg
(1152x648, 85 KB) and assets/work/workshop-nonpareil-paper.jpg (1152x768, 147 KB).
- workshops.html: workshop 09 gets a nonPareil pill, "Four hours, or two mornings", a paragraph on the two-morning format and a
  second figure. Receipts is now "Three rooms, in detail" with a nonPareil case (room photo, hosted-by and photo credit line).
- speaking.html: new top 2026 timeline item, Fri 13 Nov 2026, linking to workshop 09 and the receipts.
- index.html: the Latest chip now points to the nonPareil receipts (was Future of AI Dallas).
- Outbound links: nonPareil Plano (https://npusa.org/locations/plano/), Colleen Mier's LinkedIn profile, and her post as the
  photo source. No mention of who nonPareil serves, by Aneil's call: participants are written about like any other room.
- llms.txt recent appearances and sitemap lastmod (home, workshops, speaking) updated.
- assets/v3/more.css: links inside a Receipts case are teal (that dark section had no link color, so they fell back to browser blue).

## 2026-11-12 · SiteScope fixes: accessibility, security headers, page weight

From the SiteScope scan of 12 Nov (B, 84/100). Checked on the Vercel preview before merge: axe-core 4.10 (contrast, link-in-text-block, frame-title, scrollable-region-focusable, aria-hidden-focus, html-has-lang) came back clean on /, work-with-me, spotio, snhu, omnitracs, kalkomey, readiness, maturity, about, contact, build, workshops, build/portfolio and blog/the-wall. No image rendered stretched (rendered vs natural aspect ratio within 4% on every sized image).
- maturity.html: added doctype and lang. It now renders in standards mode (was quirks).
- Dark teal for small text on light backgrounds: #0097A7 and #00838F are now #007480 (5.1:1 on #F4F6F8, was 3.2 and 4.2). Brand teal #00BCD4 unchanged for large type and dark sections.
- Links inside running text are underlined (rule in v3.css, site.css, build.css, build-v2.css), so they don't rely on color.
- Low-contrast small text on dark raised to 4.5:1 or better: footer legal line, home photo credit and event facts, speaking photo credits, SPOTIO and SNHU thumbnail captions (inactive opacity .5 to .7).
- Video iframes on SPOTIO and SNHU have titles. The video carousel is keyboard-focusable. Readiness jump bar is inert until it appears.
- vercel.json: X-Content-Type-Options nosniff, X-Frame-Options SAMEORIGIN, Referrer-Policy strict-origin-when-cross-origin, CSP frame-ancestors/base-uri/object-src (no script or style limits, so Cal.com, Vimeo and PostHog are untouched).
- Case-study heroes resized 2400 to 1920 px, quality 78 progressive (about 35% lighter), and preloaded on their pages. build.html hero image fetchpriority high.
- width/height added to 119 images on 16 pages (layout shift), with a zero-specificity height:auto rule scoped to those images (data-wh).
- contact.html: "What to expect" block. Answer-first lines under question headings on the home talk card, work-with-me and portfolio.
- Not changed: build_cases.py is legacy (gated by --force), so the case pages were edited directly.

## 2026-11-12 · Citi accuracy fix and exact recommendation quotes

citi.html (and scripts/build_cases.py, its generator): removed the virtual-assistant claim (stat, What I Did bullet, Impact
card). Aneil confirmed 11 Nov there was no virtual assistant and no AI work at Citi. Replaced with the Apple Watch finding:
pre-launch user testing showed people didn't trust themselves with that much power on their wrist, so the experience was
tiered across watch, phone and desktop. work-with-me.html and fractional-head-of-design.html: the four recommendation
quotes (Travis Willard, Michael Grigone, Amira Maruf, Tyler Forcum) now use their exact LinkedIn words, with "..." marking
cuts. Links to their profiles unchanged.

## 2026-11-11 · Sidenote no. 07: Follow It Past the Handoff

New site-first essay at blog/follow-it-past-the-handoff.html, credited to Hannah Zhang's "non-linear" framing. Cover
assets/newsletter/sidenote-07-past-the-handoff.jpg built in Figma (brand file, page "Newsletter covers", frame 264:97) to
NEWSLETTER-COVER-STYLE. blog.html: new Latest feature, list item (lead), count 16, #SystemsThinking filter, ItemList schema
16. feed.xml, llms-full.txt, llms.txt and sitemap.xml regenerated or updated. Generator: wired.py article() gained a branch
for local posts with no LinkedIn article and no episode ("Published here first on ..."). Numbered 07 because Sidenotes 05
and 06 are already made for December, so this one publishes out of order. LinkedIn feed post scheduled separately.

## 2026-11-10 · Sketch to Ship paused: date TBD

Aneil paused the 5 December Sketch to Ship. Every live mention of the date now reads "Date TBD": build.html (date card, FAQ,
reserve strip, sticky bar), build/faq.html (FAQ and its schema answer), build/how-it-works.html, the home page card and "Next"
chip (status now "Join the list"), the Speaking timeline, llms.txt, and the speaker packet (re-rendered, 4 pages).
assets/reserve.js: paper-day date set to null, so the reserve panel says "Date TBD" and no countdown shows. build.html Event
schema: eventStatus EventPostponed (startDate kept, as schema.org asks for a postponed event with no new date). Seats and
prices unchanged; the list keeps collecting. Not changed: api/go.js campaign name "sketch-to-ship-dec5" (tracking label only).

## 2026-11-09 · PostHog follow-up: comment, project settings, proof

Proof for 1512504: live assets/analytics.js 200 with the new key (1 match) and the old key (0); 7 pages load it; www 308s to
the apex. First events in project 723395 at 14:24 to 14:43 CT ($pageview, $pageleave, $web_vitals, section_viewed,
scroll_depth, assessment_landed), all with $host aneilrazvi.com. Cubby's project 546540 last saw aneilrazvi.com at 14:11 CT.
analytics.js line 2 comment now names project 723395. Project settings (in PostHog, not in this repo): timezone
America/Chicago; web vitals on and click autocapture off, matching what the site sent before; test-account filter keeps
$host = aneilrazvi.com; new pinned dashboard "Site: leads and assessment".

## 2026-11-09 · PostHog: the site gets its own project

aneilrazvi.com now reports to its own PostHog organization and project ("aneilrazvi.com" org, project 723395, US Cloud),
instead of sharing Cubby's project 546540. Same PostHog login; the free plan allows one project per organization.
Only change: the project key on line 12 of assets/analytics.js (old phc_rv6h... out, new phc_nX3y... in). The old key appears
nowhere else in deployed files. Cubby's project, key and settings are untouched.

## 2026-11-07 · Future of AI Dallas: "not a panel, a conversation", event photos

Wording (Aneil, 6 Nov): the organizers bill it "Not a panel. A conversation." (futureofaidallas.com/memory), so every
"speaker panel" for this event is now "conversation": home chip and On Stage card title, Speaking JSON-LD Event name and
description, the FAQ answer (visible and JSON-LD), llms.txt, and the speaker packet (re-rendered, still four letter pages).
The AIGA Mini-Con line stays "panel" because that one was.
Photos: three event photos by Smagshot Photography replace the promo graphic on Speaking (stage, room, Aneil close-up, same
.sp-gal pattern as Mini-Con) and on the home On Stage card (home.css background, credit line updated). New files in
assets/speaking: future-of-ai-dallas-2026-{stage,room,aneil}.jpg, 800x534 (the organizer's web copies; swap in high-res at the
same names when Aneil downloads them). The old graphic stays in the repo, unused. Sitemap lastmod 2026-11-07 for / and speaking.
Checked locally at 1440 and 390 (iframe wrapper).

## 2026-11-05 · Capital One hero photo: a dealership finance desk

Capital One (capital-one.html): the hero background is now a couple talking through car financing with a finance manager on a
dealership floor (Aneil's photo, 5 Nov), replacing the barista at a coffee counter, which didn't say auto lending.
New file assets/work/capital-one-hero-dealership.jpg (2400x1350, about 300KB); --hero-pos 60% 40%; aria-label updated.
The old capital-one-hero.jpg stays in the repo, unused. Sitemap lastmod set to 2026-11-05. Checked locally at 1440.
Cubby push (a8c9f7b) verified live first: all new sections, images 200, banned words 0. IndexNow 200 for cubby, speaking, llms.txt.

## 2026-11-05 · Cubby case study rebuilt around the player; Speaking tagline

Cubby (cubby.html), per Aneil's comments on the 5 Nov markup (Cubby-Case-Study-Markup.html):
- Positioning: the core is now the player set for each person (brightness, contrast, color, warmth, dim, volume ceiling,
  captions, speed); the caregiver-picked library is built around it. New H1 "A video app tuned to their senses, designed and
  shipped solo", a why line from /press, title/description/og/twitter/JSON-LD updated to match.
- Hero keeps the photo (Aneil: it tells the story) and adds one iPhone (Sam's home, Balanced, from cubbyplaylist.com/press) over
  the pillow, plus the official App Store badge and "Join the Android beta" (forms.gle/UCoZSuTuahnhNbvW9, the same link as cubbyplaylist.com).
  On phones the iPhone rises from the bottom edge of the hero.
- New sections: Why I Care, See It (Shipaton demo zQNVwbs3jtM via youtube-nocookie, the with/without Cubby split from the live
  landing hero at 2x, Calm/Balanced/Engage phones), What Caregivers Taught Me (anonymized: two hours vs 20 minutes -> bulk add;
  "no escape" read as a threat -> "No recommendations. No rabbit holes."; picture and sound controls), Today & Next (facts plus
  the discovery paradox, co-parents, Android to production). Impact is gone; "The hard part" (tech stack, AI coding agents chip) is cut.
- Language guide: identity-first, intellectual and developmental disabilities spelled out, no "locked-down", "dignity" or "insulting".
  No coding claims: What I Did 05 now reads Figma -> written build plan -> AI-assisted tools in small batches, checked on a preview.
- What I Got Wrong adds the November yearly-row bug (looked clickable, wasn't; caught by using the site; yearly was always
  available in billing).
- Stats: Live (iPhone + web, Android beta) / Solo / 13+ / WCAG AA. Jump nav is eight sections.
- New images in assets/work: cubby-phone-{calm,balanced,engage}.jpg (560w), cubby-tune-split.jpg, cubby-story-now.jpg,
  app-store-badge.svg (Apple's official file, from cubbyplaylist.com). CSS in cases.css under "Cubby rebuild (Nov 2026)".
- Checked locally at 1440 and at 390 (iframe wrapper, since headless Chrome won't go narrower than ~500).

Speaking: "Imagination is the new scarcity. Let's design what should exist." now sits under the H1 (.sp-tagline in pages.css).
llms.txt: Cubby line rewritten to the new positioning and language.

## 2026-11-05 · Packet cover fixed for macOS Preview, new cover line, Speaking FAQ spacing, Work With Me ladder

- Work With Me "How much design do you actually need?": the five levels were stepped up with margin-top and kept their own heights,
  so the tops and bottoms were ragged (Aneil's screenshot). Now five equal-height cards on one baseline (grid-auto-rows:1fr), titles
  get room for two lines so every description starts at the same height, a "Lighter investment -> Heavier investment" axis sits above,
  and each card has a five-bar meter filled to its level. Under 1100px the cards become equal-height rows; under 640px, stacked cards.
  Checked at 1440, 1024 and 600 wide.
- Speaker packet: macOS Preview drew the cover's CSS grid and mask as tiled patterns with visible seams (Aneil's screenshot).
  The cover photo, navy shade and faint grid are now one flattened JPG (_source/speaker-packet/make_cover.py writes cover-hero.jpg),
  so the PDF has no masks or pattern fills. Checked with macOS's own renderer (sips, same engine as Preview) on all four pages.
- Cover line (Aneil, 5 Nov): "Imagination is the new scarcity. Let's design what should exist." replaces "Talks that make AI feel human, not hyped"
  on the packet. The Speaking page H1 is unchanged.
- Speaking: the FAQ ("Before you book") had an inline padding-top:0, so its eyebrow sat on the edge of the dark band after the light
  organizers band. Removed; it now gets the normal section padding (6.5rem desktop, 4.5rem under 700px).

## 2026-11-05 · Speaker packet; Cubby is a passion project; Behance no longer listed as ongoing

Cubby: "personal project" is now "passion project" everywhere on the site (Aneil, 5 Nov). 41 instances across about, cubby
(including JSON-LD keywords), portfolio, fractional-head-of-design, speaking, build/teams, the team one-pager, six blog posts,
llms.txt and llms-full.txt. The linkedin-import build.py, site_files.py and out/ copies are updated so a re-import keeps it.
Sitemap lastmod set to 2026-11-05 on every changed page.

Speaker packet (Aneil asked for one, 4 Nov)
- Page 2 adds "Off script is welcome": the five talks are starting points, plus a new talk (Dream It, Then Build It: anyone,
  creatives most of all, can build what they imagine now; also runs as his workshop for creatives), From Print to Digital,
  and AI in Plain English. The cover topic list includes the new talk.
- New 4-page PDF for event organizers: assets/speaking/aneil-razvi-speaker-packet.pdf (cover with short bio and headshot,
  five signature talks, recent stages and quotes, then intro to read on stage, long and short bios, at a glance, on-the-day needs, booking).
  Copy matches speaking.html; fee stays "on request".
- Source: _source/speaker-packet/speaker-packet.html. Re-render on the Mac with `bash _source/speaker-packet/render.sh` (Google Fonts need the Mac).
  Update it whenever speaking.html changes (talks, appearances, bios).
- Speaking "Booking at a glance": "Photos and a headshot on request." is now a download link to the packet (styled in assets/v3/pages.css). llms.txt links it too.

Behance: Aneil no longer facilitates Behance Portfolio Reviews (4 Nov).
- Speaking: removed the "Ongoing" group from Talks and appearances (its only item was Behance Portfolio Reviews).
- Speaking credibility strip: "Portfolio-review facilitator" now "Portfolio-review facilitator, 3 years" so it reads as a past credential.
- If I Had AI Then (build/portfolio): "Facilitates Behance Portfolio Reviews" now "Facilitated Behance Portfolio Reviews for 3 years".
- Kept as history: the "Behance Portfolio Reviews · 3 years" chip on Speaking and the past-appearances list in llms.txt.

## 2026-11-04 · Numbers-and-dates audit fixes, three posts caught up

Audit (4 Nov): every number, date and time on the 43 live pages, schema, llms files, sitemap and feed checked against the record.
Full findings: Résumé project doc SITE-AUDIT-NUMBERS-DATES-2026-11-04.

Blog
- Added Sidenote no. 03 (20 Oct), Issue no. 10 (27 Oct) and Issue no. 11 (3 Nov) as site posts, built from the live LinkedIn articles
  (build.py, then the new _source/linkedin-import/v3ify.py; v3ify reproduces all 12 existing posts byte-for-byte). Blog list, Latest feature,
  post count (15), topic filter, feed.xml, llms-full.txt, llms.txt, sitemap and the homepage Building in the Open cards updated.
- Cadence corrected to Tuesday ("New every Tuesday", "A new issue every Tuesday") on the blog and every post. Posts go out Tuesdays 7am CT.
- Coming up now lists Sidenote no. 04, Issue no. 12 and Issue no. 13.

Facts
- Kalkomey: 225%+ was the whole company's content-sales number, not Aneil's. Reframed everywhere (home stat now $300K+ cost savings,
  Kalkomey title, description, H1, stats, bullets, schema headline, About, Portfolio, Fractional page, llms.txt); 225% kept only as
  "company-wide" context on the case study. New share image assets/og/og-kalkomey.jpg.
- Privacy: "Last updated" was 20 September; the mobile-number and texts section was added 1 November. Date corrected.
- Omnitracs: "hundreds of thousands of vehicles across dozens of countries" contradicted the page's own ~1M and 60+. Now "about a million vehicles in more than 60 countries" (page, two schema descriptions).
- Sketch to Ship time added: 9am to 1pm (home, course page, FAQ, how it works, speaking, llms.txt) and in the Event and CourseInstance schema (-06:00, CST).
- Workshops: AI, Built On Paper card said three hours (course says four). Header and Work With Me now "Half a day to two weeks, for teams of 4 to 20";
  "two years ago" now "a few years ago".
- Speaking Event schema: end times, Mini-Con time and street address, online-event URLs, descriptions and images.
  Search Console (last update 2 Nov) showed the one invalid item was the nested "Texas Startup & Tech Week" superEvent
  (missing location and startDate). It is removed; the event name now carries "(Texas Startup & Tech Week)".
- Omnitracs product count settled at five (Aneil, 4 Nov): the rules-engine post said "merge four products"; now five, matching the case study. Tyler Forcum's testimonial ("3 separate product lines") is left as quoted.
- Live check after 1e03036 went READY: 33 of 33 production checks passed (curl, cache-busted); IndexNow HTTP 200 for 21 URLs.
- Maturity: InVision New Design Frontier dated 2019 (published 31 Jan 2019), not 2018.
- Cubby: competitor figures dated and corrected (Sensical 15k at launch, Kidoodle 45k+).
- About: independent practice row added (2026 to now).
- sitemap.xml lastmod set to 4 Nov on every page changed here; three new posts added.

## 2026-11-02 · Search Console, runbook, retired generators

- Google Search Console (property https://aneilrazvi.com/): sitemap resubmitted, read the same day, 37 pages discovered (was 34 on 24 Oct).
  Indexing requested for /build.html and /spotio-case-study.html (both "Indexing requested", priority crawl queue).
  Page indexing at the time: 31 indexed, 13 not. 8 of the 13 are alternates with a correct canonical (fine), 1 is /build (the QR redirect, fine),
  3 are "Discovered, currently not indexed" (Google has not crawled them yet), 1 is a duplicate without a chosen canonical (to check next time).
- RUNBOOK.md added: how to ship, preview, verify, ping IndexNow, use Search Console, build photo heroes and test lead forms.
- scripts/: seo_audit.py, indexnow.sh, preview.sh.
- Retired generators now refuse to run without --force: scripts/build_cases.py (would overwrite all nine case studies)
  and _source/linkedin-import/site_files.py (would overwrite the hand-kept sitemap.xml and llms.txt). README updated to match.

## 2026-11-02 · SEO and GEO pass

Audit: every page checked for title, description, canonical, Open Graph, Twitter card, JSON-LD, H1, alt text, sitemap and links
(script: _to_delete/seo_audit.py, not deployed). robots.txt already welcomes AI crawlers; llms.txt and llms-full.txt already strong.

Fixed
- Case-study titles were "SPOTIO, Aneil Razvi". Now keyword titles under 60 characters, e.g. "SPOTIO: Designing AI for Field Sales | Aneil Razvi".
  Same for Cubby, Omnitracs, SNHU, Kalkomey, Citi, Capital One, TPN, PhzMe, build.html and build/portfolio. og:title and twitter:title match.
- Meta descriptions over 160 characters cut to 129 to 160 on 14 pages (case studies, course pages, one blog post); og and twitter match.
- Share images: case studies used 780x487 thumbnails (LinkedIn shows those small). New 1200x630 images per case study in
  assets/og/og-<page>.jpg (hero photo, color logo, headline), used for og:image, twitter:image and the JSON-LD image.
- Structured data added where there was none: build.html (Course with three offers and course instances, plus the 5 Dec Sketch to Ship Event),
  build/faq (FAQPage with all 27 questions), build/how-it-works, build/teams (Service, $9,500), build/portfolio (Service, $395/$295),
  maturity.html and readiness.html (free WebApplication). All with Person and BreadcrumbList.
- Sitemap listed build/*.html while those pages declare build/<slug> as canonical. Sitemap now uses the canonical URLs.
  lastmod set to 2026-11-02 on the 20 pages changed today.
- llms.txt: canonical course URLs, plus the next Sketch to Ship date and founding prices.
- index.html: 16 decorative logo images got alt="".

Left as is
- maturity.html has no <html>/<head>/doctype wrapper (so no lang attribute). Adding one could change how the page renders; do it with a visual check.
- links.html and privacy.html stay out of the sitemap on purpose.

## 2026-11-02 · Cubby and SNHU hero logos from Aneil's files

- Cubby hero now uses Aneil's CUBBYLOGO.svg in brand purple #906099 (assets/logos/cubby-purple.svg), replacing the lavender variant.
- SNHU hero now uses the full-color logo (white wordmark, navy shield, blue and gold flame): assets/logos/snhu-color.svg.
- TPN is the only case-study logo still white.
- Portfolio page: the featured Cubby title now uses the same condensed uppercase type as the SPOTIO and SNHU cards (more.css .pf-feat-body h2).

## 2026-11-02 · Color client logos in the case-study heroes

- SPOTIO, Citi, Kalkomey, Capital One, Omnitracs, Cubby and PhzMe now show their brand color in the hero (class `keep-color`
  skips the white filter). Dark wordmark text was switched to white so it reads on the photo, and the brand accent stays:
  SPOTIO yellow pin, Citi red arc, Kalkomey red mark, Capital One red swoosh, Omnitracs green ring, Cubby lavender (#C0A8CE, from Figma).
- Files: assets/logos/<name>-color.svg (omnitracs-color.png and phzme-color.png are PNG). Omnitracs uses the green-ring mark from
  _source/logos/Omnitracs_Logo.png, which differs from the sun-gear mark in omnitracs.svg.
- SNHU and TPN stay white: both are one-color brands and white is their on-dark version.

## 2026-11-02 · Photo heroes on all nine case studies and About

Shipped
- Case-study heroes (SPOTIO, SNHU, Omnitracs, Kalkomey, Capital One, Citi, TPN, PhzMe, Cubby) now use the homepage treatment:
  a full-bleed photo with the 24s drift, the left-to-right navy shade and the grid. The framed image box on the right is gone.
- The client logo, in white, replaces the client name at the top of the copy column; the eyebrow keeps the category line.
- About uses the same treatment with the fly-fishing photo; the framed portrait is gone.
- Photos: assets/work/<page>-hero.jpg and about-fishing-hero.jpg, 2400x1350, 280 to 500 KB. Capital One, Omnitracs and Kalkomey
  are mirrored so the subject sits in the open right half. New logo files: assets/logos/cubby-white.svg (from Figma), phzme-color.png (keeps its orange and white; class keep-color skips the white filter).
- Styles: one reusable block `.csx-heroph` in assets/v3/cases.css (per-page `--hero`, `--hero-pos`, `--logo-h`) and `.abx-heroph` in pages.css.
- Motion stops for visitors with reduced motion turned on.

To add a photo hero to a new case study: copy the four hero lines from cubby.html, point `--hero` at a 2400x1350 photo
(subject on the right, no text in it), and swap the logo file.

## 2026-11-02 · Readiness keeps UTM tags

Fixed
- readiness.html: picking a job title rewrote the address to `?q=...&soc=...` and dropped every `utm_` tag
  before the lead was sent, so readiness leads never carried their source. The rewrite now keeps `utm_` params.
  Verified on production after deploy 584b3db: picking Graphic Designer keeps utm_source and utm_campaign in the address.
  Found by the test lead below: the maturity and Build rows kept utm_source=claude-test, the readiness row had null.

## 2026-11-02 · v3 supporting materials (commit 277776d)

Shipped
- Team one-pager rebuilt in the course theme (Graphite and Marigold): `assets/course/team-one-pager.html` and `.pdf`
- Thirty-Six Squares PDF refreshed: `thirty-six-squares.pdf`
- New share image `assets/og-image-v5.jpg`, wired into every public page's `og:image`
- Lead emails reworked in `api/lead.js` (maturity, readiness and Build list paths)
- Cubby wording updated across the case-study and site pages (31 files total)

Verified on production
- Vercel production deploy READY on commit 277776d
- One-pager, PDF and share image all return 200 with the right content types
- Every public page points `og:image` at og-image-v5.jpg. Only build-v2, idea-map and report have none, and all three are noindex
- End-to-end test lead through maturity.html (utm_source=claude-test, email aneilsr+sitetest@gmail.com):
  page showed "Report on its way", visitor email and "New lead" notice to hi@ both arrived,
  `leads` row written with status New and report_sent_at set, and the report.html link in the email renders

Also tested the same night (aneilsr+sitetest@gmail.com, name Claude Test)
- Readiness (Graphic Designer): page said "On its way", visitor email and "Readiness lookup" notice to hi@ both arrived, row written with report_sent_at
- Build list (at-home list): page said "Check your inbox", visitor email "You are on the list for the course" arrived, row written with report_sent_at
  The "Build list: ..." notice to hi@ is in the hi@ inbox at 8:28 PM (Resend: Delivered). hi@ forwards every message to
  aneilsr@gmail.com, and this one copy never arrived there, with no bounce in hi@. Gmail dropped the forwarded copy silently.
  The site code is fine, and earlier Build notices (Sep and Oct) forwarded normally. hi@ inbox is the source of truth for lead notices.
- All three test rows were deleted from `leads` afterwards
