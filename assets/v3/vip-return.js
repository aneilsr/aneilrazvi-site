/* Summit VIP: a way back to the offer (7 Dec 2026).
   /build/summit-vip is unlisted (noindex, not in the sitemap, linked from nowhere), so a VIP who clicked
   around the site had no way back to it except the browser's Back button.
   Opening the VIP page now remembers it in this browser (localStorage) until the offer ends on 31 Jan 2027.
   After that, every page offers a way back: a "Your VIP offer" tab in the course menu, or a small pill on
   other pages. Anyone who never opened the VIP page sees nothing, so the page stays unlisted. */
(function () {
  var KEY = 'arz_summit_vip', VIP = '/build/summit-vip';
  var ENDS = Date.UTC(2027, 1, 1, 6); // 1 Feb 2027, midnight Central
  var path = location.pathname.replace(/\.html$/, '').replace(/\/+$/, '');
  var onVip = path === VIP;

  function store(fn) { try { return fn(window.localStorage); } catch (e) { return null; } }
  if (Date.now() >= ENDS) { store(function (s) { s.removeItem(KEY); }); return; }

  var css = document.createElement('style');
  css.textContent =
    'nav.subnav a.vip-ret{padding:9px 12px;border:1px solid #F2B632;border-radius:4px;color:#F2B632;letter-spacing:.1em}' +
    'nav.subnav a.vip-ret:hover{background:#F2B632;color:#1A1407;border-color:#F2B632}' +
    // on the VIP page itself it is the current tab, so it looks like every other current tab: white text, accent underline
    'nav.subnav a.vip-ret[aria-current="page"]{padding:20px 0 18px;border:0;border-bottom:2px solid #F2B632;border-radius:0;background:none;color:#fff}' +
    '.vip-pill{position:fixed;left:16px;bottom:16px;z-index:40;display:inline-flex;align-items:center;gap:8px;' +
    "font:500 12px/1 'JetBrains Mono',ui-monospace,Menlo,monospace;letter-spacing:.1em;text-transform:uppercase;" +
    'text-decoration:none;color:#1A1407;background:#F2B632;padding:12px 16px;border-radius:999px;box-shadow:0 8px 24px rgba(0,0,0,.28)}' +
    '.vip-pill:hover{filter:brightness(1.06)}' +
    '.vip-pill:focus-visible{outline:2px solid #fff;outline-offset:2px}' +
    '@media print{.vip-pill{display:none}}';
  document.head.appendChild(css);

  if (onVip) { store(function (s) { s.setItem(KEY, String(Date.now())); }); return; }
  if (!store(function (s) { return s.getItem(KEY); })) return;

  var sub = document.querySelector('nav.subnav.course-sub .subnav-in');
  if (sub) {
    var tab = document.createElement('a');
    tab.href = VIP; tab.className = 'vip-ret'; tab.textContent = 'Your VIP offer';
    sub.insertBefore(tab, sub.firstElementChild);
    return;
  }
  var pill = document.createElement('a');
  pill.href = VIP; pill.className = 'vip-pill';
  pill.textContent = 'Back to your VIP offer';
  document.body.appendChild(pill);
})();
