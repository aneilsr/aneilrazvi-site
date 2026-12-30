#!/usr/bin/env python3
"""Keep the hand-kept blog surfaces in step with the LinkedIn import build.

Usage (from the repo root):
    python3 scripts/blog_sync.py <build-out-dir> [--check]

<build-out-dir> is the folder build.py wrote (it holds posts.json).
Upcoming issues come from _source/linkedin-import/schedule.json.

Rewrites, in place:
  blog.html    post count, Latest feature, the post list, Coming up
  index.html   the three newest posts in "Building in the Open"
  llms.txt     the Writing list
  sitemap.xml  one <url> per post; lastmod bumped on blog.html, index.html and changed posts
Unchanged input gives unchanged files, so it is safe to run every week.
--check prints what would change and writes nothing.
"""
import sys, os, re, json, html, datetime, subprocess
from zoneinfo import ZoneInfo

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://aneilrazvi.com"
SERIES = {"issue": "Building in the Open", "sidenote": "Sidenotes", "thoughts": "Thoughts", "doors": "The Four Doors", "learnings": "Learnings", "podcast": "Podcast", "talk": "Talks", "conversation": "Conversations"}
TODAY = datetime.datetime.now(ZoneInfo("America/Chicago")).date()


def ea(s):  # attribute and list-card text, matches the live markup (&quot; and &#x27;)
    return html.escape(s, quote=True)


def et(s):  # plain text node
    return html.escape(s, quote=False)


def d(iso):
    return datetime.date.fromisoformat(iso[:10])


def mdy(iso):
    x = d(iso)
    return "%s %d, %d" % (x.strftime("%b"), x.day, x.year)


def dmon(iso):
    x = d(iso)
    return "%d %s" % (x.day, x.strftime("%b"))


def sentences(text, limit=120):
    parts = re.split(r"(?<=[.!?])\s+", text.strip())
    out = parts[0]
    for p in parts[1:]:
        if len(out) + 1 + len(p) > limit:
            break
        out += " " + p
    return out


def sub_once(pattern, repl, s, name, flags=re.S):
    new, n = re.subn(pattern, lambda m: repl, s, count=1, flags=flags)
    if n != 1:
        sys.exit("blog_sync: could not find the %s block" % name)
    return new


def list_item(p, lead):
    tags = p.get("topics") or []
    return ('<li class="bx-item" data-tags="%s"%s><a href="/blog/%s.html"><img src="/assets/newsletter/%s" alt="%s, %s" loading="lazy" width="1200" height="675">'
            '<span><span class="lbl">%s</span><b>%s</b><p>%s</p><span class="meta">%s · %s min read</span><span class="tg">%s</span></span></a></li>') % (
        " ".join(tags), ' data-lead="1"' if lead else "", p["slug"], p["cover"], ea(p["title"]), ea(p["label"]),
        ea(p["label"]), ea(p["title"]), ea(p["dek"]), mdy(p["published"]), p["minutes"], " ".join("#" + t for t in tags))


def feature(p):
    return ('<a class="bx-feature xh" href="/blog/%s.html">\n'
            '    <div>\n'
            '      <div class="wx-chips"><span class="wx-chip solid">Latest</span><span class="wx-chip teal">%s</span><span class="wx-chip">%s</span></div>\n'
            '      <p class="wx-date">%s · %s min read</p>\n'
            '      <h2>%s</h2>\n'
            '      <p>%s</p>\n'
            '      <span class="wx-btn">Read</span>\n'
            '    </div>\n'
            '    <span class="p-zoom"><img src="/assets/newsletter/%s" alt="%s, %s" width="1200" height="675"></span>\n'
            '  </a>') % (p["slug"], ea(SERIES.get(p["kind"], "Writing")), ea(p["label"]), mdy(p["published"]), p["minutes"],
                         ea(p["title"]), ea(p["dek"]), p["cover"], ea(p["title"]), ea(p["label"]))


def coming_up(schedule, published_titles):
    items = [s for s in schedule if s.get("status", "scheduled") == "scheduled"
             and s["title"].lower() not in published_titles and d(s["date"]) > TODAY]
    items.sort(key=lambda s: s["date"])
    lis = "".join('<li data-date="%s"><span class="no">%s · %s</span><b>%s</b><span class="dek">%s</span></li>' % (
        s["date"], ea(s["label"]), mdy(s["date"]).rsplit(",", 1)[0], ea(s["title"]), ea(s["dek"])) for s in items)
    return '<section class="blk wx-pop" id="coming-up"%s><h4>Coming up</h4><ol class="bx-next">%s</ol></section>' % (
        "" if items else " hidden", lis), items


def home_card(p):
    if p["kind"] in ("podcast", "talk", "conversation"):
        k = "%s · %s" % (SERIES[p["kind"]], p.get("podcast_name") or p["label"])
    else:
        k = "%s · %s" % (p["label"], dmon(p["published"]))
    return '<a class="post v3rv" href="blog/%s.html"><span class="k">%s</span><h4>%s</h4><p>%s</p></a>' % (
        p["slug"], et(k), et(p["title"]), et(sentences(p["dek"])))


def llms_line(p):
    return '- %s, "%s" (%s): %s %s/blog/%s.html' % (p["label"], p["title"].replace('"', "'"), p["published"][:10], p["dek"], SITE, p["slug"])


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    check = "--check" in sys.argv
    if not args:
        sys.exit(__doc__)
    posts = json.load(open(os.path.join(args[0], "posts.json")))
    sched_path = os.path.join(ROOT, "_source", "linkedin-import", "schedule.json")
    schedule = json.load(open(sched_path)) if os.path.exists(sched_path) else []
    newest = sorted(posts, key=lambda p: p["published"], reverse=True)
    oldest = list(reversed(newest))
    titles = {p["title"].lower() for p in posts}
    changed = {}

    # blog.html
    path = os.path.join(ROOT, "blog.html"); s = open(path, encoding="utf-8").read(); o = s
    s = sub_once(r'<div class="p-meta"><span><b>\d+</b> posts</span>', '<div class="p-meta"><span><b>%d</b> posts</span>' % len(posts), s, "post count")
    s = sub_once(r'<a class="bx-feature xh" href=.*?</a>', feature(newest[0]), s, "Latest feature")
    s = sub_once(r'<ol class="bx-list">.*?</ol>', '<ol class="bx-list">' + "".join(list_item(p, i == 0) for i, p in enumerate(newest)) + '</ol>', s, "post list")
    block, upcoming = coming_up(schedule, titles)
    s = sub_once(r'<section class="blk wx-pop"(?: id="coming-up")?(?: hidden)?><h4>Coming up</h4>.*?</section>', block, s, "Coming up")
    if s != o:
        changed[path] = s

    # index.html
    path = os.path.join(ROOT, "index.html"); s = open(path, encoding="utf-8").read(); o = s
    cards = "\n".join("        " + home_card(p) for p in newest[:3])
    m = re.search(r'(<section class="light" id="h-writing">.*?<div class="wr">\n)(.*?)(\n      </div>\n      <a class="more" href="blog.html">)', s, re.S)
    if not m:
        sys.exit("blog_sync: could not find the home writing block")
    s = s[:m.start(2)] + cards + s[m.end(2):]
    if s != o:
        changed[path] = s

    # llms.txt
    path = os.path.join(ROOT, "llms.txt"); s = open(path, encoding="utf-8").read(); o = s
    m = re.search(r'(## Writing: Building in the Open\n\n[^\n]*\n\n)((?:- [^\n]*\n)+)', s)
    if not m:
        sys.exit("blog_sync: could not find the llms.txt Writing list")
    s = s[:m.start(2)] + "\n".join(llms_line(p) for p in oldest) + "\n" + s[m.end(2):]
    if s != o:
        changed[path] = s

    # sitemap.xml
    path = os.path.join(ROOT, "sitemap.xml"); s = open(path, encoding="utf-8").read(); o = s
    git = subprocess.run(["git", "status", "--porcelain", "blog/"], cwd=ROOT, capture_output=True, text=True).stdout
    touched = set(re.findall(r"blog/([^\s]+)\.html", git))
    today = TODAY.isoformat()
    first_post = re.search(r'  <url><loc>%s/blog/' % re.escape(SITE), s)
    for p in oldest:  # each new post goes on top, so the newest ends up first
        loc = "%s/blog/%s.html" % (SITE, p["slug"])
        if loc not in s:
            line = "  <url><loc>%s</loc><lastmod>%s</lastmod><priority>0.7</priority></url>\n" % (loc, today)
            at = first_post.start() if first_post else s.index("</urlset>")
            s = s[:at] + line + s[at:]
            first_post = re.search(r'  <url><loc>%s/blog/' % re.escape(SITE), s)
        elif p["slug"] in touched:
            s = re.sub(r'(<loc>%s</loc><lastmod>)[^<]*' % re.escape(loc), r'\g<1>' + today, s)
    for page in ("blog.html", "index.html"):
        if os.path.join(ROOT, page) in changed:
            s = re.sub(r'(<loc>%s/%s</loc><lastmod>)[^<]*' % (re.escape(SITE), re.escape(page)), r'\g<1>' + today, s)
    if s != o:
        changed[path] = s

    for path, text in changed.items():
        print(("would update " if check else "updated ") + os.path.relpath(path, ROOT))
        if not check:
            open(path, "w", encoding="utf-8").write(text)
    print("posts: %d, latest: %s (%s), coming up: %s" % (len(posts), newest[0]["label"], newest[0]["published"][:10],
          ", ".join(u["label"] for u in upcoming) or "nothing scheduled, add the next batch to schedule.json"))


if __name__ == "__main__":
    main()
