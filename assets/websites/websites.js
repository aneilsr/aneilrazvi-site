/* Websites you own (Dec 2026): reveal on scroll, hero stack parallax, start form. */
(function(){
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Reveal: cards slide in once as they enter the screen.
  var items = document.querySelectorAll('.ws-rv');
  if (!('IntersectionObserver' in window) || reduce) {
    for (var i = 0; i < items.length; i++) items[i].classList.add('in');
  } else {
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){ if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    for (var j = 0; j < items.length; j++) io.observe(items[j]);
  }

  // 2. Parallax: the hero stack drifts a little slower than the page on wide screens.
  var stack = document.querySelector('.ws-stack');
  if (stack && !reduce) {
    var ticking = false;
    var move = function(){
      ticking = false;
      if (window.innerWidth < 960) { stack.style.transform = ''; return; }
      var y = Math.min(window.scrollY, 900);
      stack.style.transform = 'translate3d(0,' + (y * -0.08).toFixed(1) + 'px,0)';
    };
    window.addEventListener('scroll', function(){ if (!ticking) { ticking = true; requestAnimationFrame(move); } }, { passive: true });
    move();
  }

  // 3. Start form: posts to /api/lead with source "websites".
  var f = document.getElementById('ws-form');
  if (!f) return;
  var msg = f.querySelector('.msg');
  var sid = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : ('ws-' + Date.now() + '-' + Math.random().toString(36).slice(2));
  var qs = new URLSearchParams(location.search);
  f.addEventListener('submit', function(ev){
    ev.preventDefault();
    if (f.website_hp && f.website_hp.value) return;           // bots fill the hidden box
    var d = new FormData(f);
    var email = String(d.get('email') || '').trim();
    var name = String(d.get('name') || '').trim();
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      msg.className = 'msg err'; msg.textContent = 'Please add your name and a working email.'; return;
    }
    var btn = f.querySelector('button[type=submit]');
    btn.disabled = true; btn.textContent = 'Sending…';
    var body = {
      session_id: sid, source: 'websites', gated: true,
      name: name, email: email, company: String(d.get('company') || '').trim(),
      answers: {
        current_site: String(d.get('current_site') || '').trim(),
        goal: String(d.get('goal') || '').trim(),
        updater: String(d.get('updater') || ''),
        page: location.pathname
      },
      utm_source: qs.get('utm_source'), utm_medium: qs.get('utm_medium'), utm_campaign: qs.get('utm_campaign'),
      utm_content: qs.get('utm_content'), referrer: document.referrer || null, landing_path: location.pathname
    };
    fetch('/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function(r){ return r.json().catch(function(){ return {}; }).then(function(j){ return { ok: r.ok, j: j }; }); })
      .then(function(res){
        if (!res.ok) throw new Error('bad');
        f.reset();
        msg.className = 'msg';
        msg.textContent = res.j && res.j.mailed
          ? 'Thanks. A copy is in your inbox, and I’ll reply by email to set up a call.'
          : 'Thanks, it came through. I’ll reply by email to set up a call.';
        btn.textContent = 'Sent';
      })
      .catch(function(){
        btn.disabled = false; btn.textContent = 'Send';
        msg.className = 'msg err';
        msg.innerHTML = 'That didn’t go through. Email me at <a href="mailto:hi@aneilrazvi.com">hi@aneilrazvi.com</a> instead.';
      });
  });
})();
