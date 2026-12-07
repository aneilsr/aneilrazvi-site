/* "Choose your parts" panel for AI, Built On Paper (v2, 7 Dec 2026).
   The course is one path in four parts. Each part can be taken live, online or 1:1, alone or with others.
   Part 1 is free (the kit), so the panel points to it instead of holding a seat for it.
   Load it with /assets/reserve.css. It opens from:
   - any element with data-open="m2" | "m3" | "m4" | "path" (the whole path online), or the older
     "paper-day" | "paper-day-home" | "build-cohort" | "self-paced"
   - any link to /build.html#reserve (also #seat, #choose, #reserve-home, #reserve-build, #reserve-self)
   SEATS is the one place seat counts and dates live. Counters only show once a date is set. */
(function(){
  "use strict";
  if(window.AneilReserve) return;

  /* Set "date" (for example "2027-01-16") when a live date is booked, and update "taken" as seats sell. */
  var SEATS = {
    "m2-live": { total: 12, taken: 0, date: null },   /* Sketch to Ship room */
    "m3-live": { total: 8,  taken: 0, date: null }    /* Build cohort */
  };
  var CAP = { "m2-live": 6, "m3-live": 4 };            /* most seats one person can hold at once */
  /* [format key, button label, product name, price shown, small line under the price, detail line] */
  var MODS = {
    m2: { name:"Sketch &amp; test", sub:"Build it on paper, watch people try it, fix it", fmts:[
      ["live","Live","Sketch to Ship","$99","founding","One Saturday morning in Dallas-Fort Worth, 9am to 1pm. Then $149. Students $49."],
      ["home","At home","Sketch to Ship at home","","price at launch","The same moves with a print kit and short videos. Opens soon."],
      ["online","Online","Online module","","opens soon","Part 2 of the online course, at your pace."] ] },
    m3: { name:"Build with AI", sub:"Turn tested paper into a working first version", fmts:[
      ["live","Live","Build cohort","$897","or 2 &times; $459","Saturday mornings, live online, after the first Sketch to Ship. Students $299."],
      ["online","Online","Online module","","opens soon","Part 3 of the online course, at your pace."] ] },
    m4: { name:"Launch", sub:"Get it to the right people", fmts:[
      ["online","Online","Online module","","opens soon","Part 4 of the online course, at your pace."],
      ["workshop","Workshop","Launch workshop","","being built","Built from a real launch. One email when it opens."] ] }
  };
  var PRICE = { "m2-live":99, "m3-live":897 };
  var WHOLE = 397;                                     /* the whole path, online */
  var ORDER = ["m2","m3","m4"];
  var LEGACY = { "m2-live":"paper-day", "m2-home":"paper-day-home", "m3-live":"build-cohort" };  /* what /api/lead already knows */
  var HASH = { "#reserve":"m2", "#seat":"m2", "#choose":"none", "#reserve-home":"paper-day-home", "#reserve-build":"m3", "#reserve-self":"path" };
  var OPENERS = { m2:1, m3:1, m4:1, path:1, none:1, "paper-day":1, "paper-day-home":1, "build-cohort":1, "self-paced":1 };
  var COURSE_PATHS = { "/build.html":1, "/build":1, "/build/":1 };
  /* The exact words a visitor agrees to. They are saved with the number, so keep this and privacy.html#texts in step. */
  var SMS_TEXT = "Text me the address and a reminder before my session. Up to 3 texts, from Aneil. Msg and data rates may apply. Reply STOP to opt out.";

  function left(k){ var s=SEATS[k]; return s ? Math.max(0, s.total - s.taken) : 0; }
  function money(n){ return "$"+n.toLocaleString("en-US"); }
  var DAY=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"], MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  function asDate(iso){ var p=String(iso).split("-"); return new Date(+p[0], +p[1]-1, +p[2]); }
  function fmt(iso){ var d=asDate(iso); return DAY[d.getDay()]+" "+d.getDate()+" "+MON[d.getMonth()]; }
  function daysTo(iso){ var t=new Date(); t.setHours(0,0,0,0); return Math.round((asDate(iso)-t)/86400000); }
  function untilText(iso){ var n=daysTo(iso); return n>1 ? n+" days to go" : n===1 ? "Tomorrow" : n===0 ? "Today" : ""; }
  function seatsText(k){
    var n=left(k), tot=SEATS[k].total;
    if(n===0) return "Full. The list gets first pick of the next room.";
    if(n<=3) return "Only "+n+" of "+tot+" seats left.";
    return n+" of "+tot+" seats left.";
  }
  function meter(k, mine){
    var s=SEATS[k], h="", m=Math.min(mine||0, left(k));
    for(var i=0;i<s.total;i++){ h+='<i'+(i<s.taken ? '' : i<s.taken+m ? ' class="mine"' : ' class="open"')+'></i>'; }
    return h;
  }

  var CHECK='<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M2.5 7.5l3 3 6-7" fill="none" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function row(m){
    var d=MODS[m], n=m.slice(1);
    return '<div class="rsv-pick" data-path="'+m+'">'+
      '<button type="button" class="rsv-ph" role="checkbox" aria-checked="false">'+
        '<span class="rsv-chk" aria-hidden="true">'+CHECK+'</span>'+
        '<span class="rsv-nm">Part '+n+' &middot; '+d.name+'</span>'+
        '<span class="rsv-pr" id="rsv-pr-'+m+'"></span>'+
        '<span class="rsv-sb">'+d.sub+'</span>'+
      '</button><div class="rsv-pb">'+
        '<div class="rsv-fmts" role="group" aria-label="Format for Part '+n+'">'+
          d.fmts.map(function(f){ return '<button type="button" data-fmt="'+f[0]+'" aria-pressed="false">'+f[1]+'</button>'; }).join("")+
        '</div>'+
        '<p class="rsv-pline" id="rsv-detail-'+m+'"></p>'+
        '<div class="rsv-count" data-count="'+m+'" aria-live="polite"></div>'+
        '<p class="rsv-pline rsv-need" id="rsv-need-'+m+'" style="display:none"></p>'+
      '</div></div>';
  }
  var HTML =
    '<div class="rsv-scrim" id="rsv-scrim"></div>'+
    '<aside class="rsv-drawer" id="rsv-drawer" role="dialog" aria-modal="true" aria-labelledby="rsv-title" aria-hidden="true">'+
      '<div class="rsv-grab" aria-hidden="true"></div>'+
      '<div class="rsv-dh"><p class="rsv-eyebrow">No payment today</p>'+
        '<button class="rsv-x" type="button" data-rsv-close aria-label="Close"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 3l12 12M15 3L3 15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></div>'+
      '<div class="rsv-db">'+
        '<h2 class="rsv-title" id="rsv-title">Choose your parts</h2>'+
        '<div class="rsv-free"><b>Part 1 &middot; Vision is free.</b> Start with the kit: <a href="/build/one-source-of-truth">get it here</a>, or <a href="https://cal.com/aneil-razvi/setup-session" target="_blank" rel="noopener">book a 1:1 setup, $190</a>.</div>'+
        '<p class="rsv-dlab" id="rsv-pick-lab">Then pick one or more. Mix live and online.</p>'+
        '<div class="rsv-picks" role="group" aria-labelledby="rsv-pick-lab">'+ORDER.map(row).join("")+'</div>'+
        '<p class="rsv-pline rsv-whole"><button type="button" class="rsv-linkbtn" id="rsv-whole">Want the whole path online? Pick all of it, '+money(WHOLE)+'</button></p>'+
        '<div class="rsv-stepper" id="rsv-seats"><b>How many people?</b>'+
          '<div class="rsv-ctl"><button type="button" data-rsv-step="-1" aria-label="One fewer person">&minus;</button><output id="rsv-count" aria-live="polite">1</output><button type="button" data-rsv-step="1" aria-label="One more person">+</button></div></div>'+
        '<p class="rsv-capnote" id="rsv-capnote" aria-live="polite" style="display:none"></p>'+
        '<div class="rsv-lines" id="rsv-lines"></div>'+
        '<p class="rsv-small">Nothing is charged now. When a date is set or a part opens, you get first pick and a secure Stripe checkout.</p>'+
        '<a class="rsv-alt" href="https://cal.com/aneil-razvi/intro" target="_blank" rel="noopener">Rather work 1:1, or have questions first? Grab 15 minutes &rarr;</a>'+
        '<div class="rsv-done"><p class="rsv-eyebrow">You\'re on the list</p><h3>Check your inbox</h3>'+
          '<p>I\'ve sent what happens next. When a date is set or a part opens, you\'ll hear first, with a secure checkout link.</p>'+
          '<button class="rsv-btn" type="button" data-rsv-close>Back to the page</button></div>'+
      '</div>'+
      '<div class="rsv-df">'+
        '<div class="rsv-row rsv-who"><label class="rsv-sr" for="rsv-name">First name</label>'+
          '<input class="rsv-input" type="text" id="rsv-name" placeholder="First name" autocomplete="given-name" maxlength="60">'+
          '<label class="rsv-sr" for="rsv-phone">Mobile number, optional</label>'+
          '<input class="rsv-input" type="tel" id="rsv-phone" placeholder="Mobile (optional)" autocomplete="tel-national" inputmode="tel" maxlength="20"></div>'+
        '<label class="rsv-consent" id="rsv-consent"><input type="checkbox" id="rsv-sms"><span>'+SMS_TEXT+' <a href="/privacy.html#texts" target="_blank" rel="noopener">Privacy</a></span></label>'+
        '<div class="rsv-row"><label class="rsv-sr" for="rsv-email">Email</label>'+
        '<input class="rsv-input" type="email" id="rsv-email" placeholder="you@email.com" autocomplete="email">'+
        '<button class="rsv-btn" id="rsv-submit" type="button">Tell me when it opens</button></div>'+
        '<p class="rsv-msg" id="rsv-msg" role="status" aria-live="polite"></p></div>'+
    '</aside>';

  var dr, scrim, lastFocus=null, homeMode=false;
  var state={ picks:{m2:false,m3:false,m4:false}, fmt:{m2:"live",m3:"live",m4:"online"}, seats:1, shown:{} };
  function $(id){ return document.getElementById(id); }
  function keyOf(m){ return m+"-"+state.fmt[m]; }
  function fmtOf(m){ var k=state.fmt[m]; return MODS[m].fmts.filter(function(f){ return f[0]===k; })[0]; }
  function picked(){ return ORDER.filter(function(m){ return state.picks[m]; }); }
  function counted(){ return picked().map(keyOf).filter(function(k){ return !!SEATS[k]; }); }
  function wholeOnline(){ return ORDER.every(function(m){ return state.picks[m] && state.fmt[m]==="online"; }); }
  function maxSeats(){ var c=counted(); if(!c.length) return 1; return Math.max(1, Math.min.apply(null, c.map(function(k){ return Math.min(CAP[k], left(k) || 1); }))); }

  /* Seat counters show only for a live format with a date. "12 of 12 seats left, date TBD" reads as empty. */
  function renderCount(m){
    var box=dr.querySelector('[data-count="'+m+'"]'), k=keyOf(m), s=SEATS[k];
    if(!s || !s.date || !state.picks[m]){ box.style.display="none"; box.innerHTML=""; return; }
    box.style.display="";
    var n=left(k), mine=Math.min(state.seats, n), after=n-mine, prev=state.shown[k];
    box.className="rsv-count"+(n>0 && n<=3 ? " low" : "");
    box.innerHTML='<span class="rsv-meter" aria-hidden="true">'+meter(k, mine)+'</span>'+
      (n===0 ? '<span class="rsv-ct">Full. You\'ll get first pick of the next room.</span>'
             : '<span class="rsv-ct"><b>'+n+'</b> of '+s.total+' seats left'+(mine ? ' <span class="rsv-after">&rarr; <b class="rsv-n2">'+after+'</b> after yours</span>' : '')+'</span>');
    if(prev!==undefined && prev!==after){ var t=box.querySelector(".rsv-n2"); if(t) t.classList.add("rsv-tick"); }
    state.shown[k]=after;
  }

  function render(){
    ORDER.forEach(function(m){
      var c=dr.querySelector('.rsv-pick[data-path="'+m+'"]'), on=!!state.picks[m], f=fmtOf(m), k=keyOf(m), s=SEATS[k];
      c.classList.toggle("on",on); c.querySelector(".rsv-ph").setAttribute("aria-checked",on?"true":"false");
      [].forEach.call(c.querySelectorAll("[data-fmt]"),function(b){ b.setAttribute("aria-pressed", b.getAttribute("data-fmt")===state.fmt[m] ? "true" : "false"); });
      $("rsv-pr-"+m).innerHTML = (f[3] || f[2])+"<small>"+(f[3] ? f[4] : f[4])+"</small>";
      var when = s ? (s.date ? fmt(s.date)+(untilText(s.date) ? ", "+untilText(s.date) : "") : "Date TBD.") : "";
      $("rsv-detail-"+m).innerHTML = (f[3] ? "<b>"+f[2]+".</b> " : "")+f[5]+(s ? " "+when : "");
    });
    /* Entry checks, not required courses: each part asks for what the part before hands you. */
    var need3=$("rsv-need-m3"), need4=$("rsv-need-m4");
    need3.style.display = (state.picks.m3 && !state.picks.m2) ? "" : "none";
    need3.innerHTML = 'Builds from a paper prototype people have tested. Bring yours, or <button type="button" class="rsv-linkbtn" data-add="m2">add Part 2</button>.';
    need4.style.display = (state.picks.m4 && !state.picks.m3) ? "" : "none";
    need4.innerHTML = 'Launch starts from something live, even a small first version. Bring yours, or <button type="button" class="rsv-linkbtn" data-add="m3">add Part 3</button>.';

    var anySeat=counted().length>0, mx=maxSeats();
    if(!anySeat) state.seats=1;
    state.seats=Math.max(1, Math.min(state.seats, mx));
    $("rsv-seats").style.display = anySeat ? "" : "none";
    $("rsv-count").textContent=state.seats;
    dr.querySelector('[data-rsv-step="-1"]').disabled = state.seats<=1;
    dr.querySelector('[data-rsv-step="1"]').disabled = state.seats>=mx;
    var atCap = anySeat && mx>1 && state.seats>=mx, note=$("rsv-capnote");
    var lim = counted().filter(function(k){ return Math.min(CAP[k], left(k) || 1)===mx; })[0];
    note.style.display = atCap ? "" : "none";
    note.innerHTML = atCap ? 'Bringing more than '+mx+'? <a href="https://cal.com/aneil-razvi/intro" target="_blank" rel="noopener">Let\'s set up '+(lim==="m2-live" ? "a private room" : "a private cohort")+' &rarr;</a>' : "";
    ORDER.forEach(renderCount);
    $("rsv-whole").parentNode.style.display = wholeOnline() ? "none" : "";

    var ppl=state.seats, rows=[];
    if(wholeOnline()){
      rows.push(["The whole path, online (Parts 1 to 4)", money(WHOLE)+'<small style="display:block;font-weight:500">opens soon</small>']);
    } else {
      picked().forEach(function(m){
        var f=fmtOf(m), p=PRICE[keyOf(m)];
        rows.push(["Part "+m.slice(1)+", "+f[2]+(p && ppl>1 ? " &times; "+ppl : ""), p ? money(p*ppl) : (f[4].charAt(0).toUpperCase()+f[4].slice(1))]);
      });
      if(state.picks.m2 && state.picks.m3 && state.fmt.m2==="live" && state.fmt.m3==="live"){
        rows.push(["Sketch to Ship counts toward the Build cohort", "&minus;"+money(PRICE["m2-live"]*ppl), "credit"]);
      }
    }
    $("rsv-lines").innerHTML = rows.map(function(r){ return '<div class="rsv-ln'+(r[2]?" "+r[2]:"")+'"><span>'+r[0]+'</span><span>'+r[1]+'</span></div>'; }).join("") +
      (rows.length ? '<div class="rsv-ln total"><span>Due today</span><span>$0</span></div>' : '');
    $("rsv-submit").textContent = anySeat ? (ppl>1 ? "Hold my seats" : "Hold my seat") : "Tell me when it opens";
    /* Texts are only for a live session, so the number and the box hide otherwise. */
    $("rsv-phone").style.display = anySeat ? "" : "none";
    $("rsv-consent").style.display = anySeat ? "" : "none";
  }

  function flash(t,cls){ var m=$("rsv-msg"); m.textContent=t; m.className="rsv-msg "+(cls||"ok"); }
  function focusables(){ return [].slice.call(dr.querySelectorAll('button,a[href],input')).filter(function(e){ return e.offsetParent!==null && !e.disabled; }); }

  function apply(key){
    state.picks={m2:false,m3:false,m4:false};
    state.fmt={m2: homeMode ? "home" : "live", m3:"live", m4:"online"};
    if(key==="m2"||key==="paper-day"){ state.picks.m2=true; }
    else if(key==="paper-day-home"){ state.picks.m2=true; state.fmt.m2="home"; }
    else if(key==="m3"||key==="build-cohort"){ state.picks.m3=true; }
    else if(key==="m4"){ state.picks.m4=true; }
    else if(key==="path"||key==="self-paced"){ ORDER.forEach(function(m){ state.picks[m]=true; state.fmt[m]="online"; }); }
  }
  function openDrawer(key){
    if(!dr) init();
    lastFocus=document.activeElement;
    if(key) apply(key);
    state.shown={};
    dr.classList.remove("sent"); $("rsv-msg").textContent=""; render();
    dr.classList.add("on"); scrim.classList.add("on"); dr.setAttribute("aria-hidden","false");
    document.documentElement.classList.add("rsv-locked");
    setTimeout(function(){ var f=dr.querySelector('.rsv-pick.on .rsv-ph') || dr.querySelector('.rsv-ph'); if(f) f.focus(); },60);
  }
  function closeDrawer(){
    if(!dr) return;
    dr.classList.remove("on"); scrim.classList.remove("on"); dr.setAttribute("aria-hidden","true");
    document.documentElement.classList.remove("rsv-locked");
    if(lastFocus && lastFocus.focus) lastFocus.focus();
  }

  /* which button or link wants the panel */
  function targetOf(el){
    var o=el.closest("[data-open]");
    if(o){ var k=o.getAttribute("data-open"); if(OPENERS[k]) return k; }
    var a=el.closest("a[href]"); if(!a) return null;
    var u; try{ u=new URL(a.getAttribute("href"), location.href); }catch(e){ return null; }
    if(u.origin!==location.origin || !HASH[u.hash]) return null;
    if(COURSE_PATHS[u.pathname] || u.pathname===location.pathname) return HASH[u.hash];
    return null;
  }

  var qs=new URLSearchParams(location.search);
  function sid(){ try{ var k=sessionStorage.getItem("bsid"); if(!k){k=Math.random().toString(36).slice(2)+Date.now().toString(36); sessionStorage.setItem("bsid",k);} return k; }catch(e){ return "ns-"+Math.random().toString(36).slice(2); } }
  var FAIL="That did not save. Try again, or email hi@aneilrazvi.com.";
  function submit(){
    var btn=$("rsv-submit"), v=($("rsv-email").value||"").trim();
    if(!picked().length){ flash("Pick at least one part.","err"); return; }
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)){ flash("That email does not look right.","err"); $("rsv-email").focus(); return; }
    var nm=($("rsv-name").value||"").trim().slice(0,60), ph=($("rsv-phone").value||"").trim(), ok=$("rsv-sms").checked, tel=null;
    var askTel = $("rsv-phone").style.display!=="none";
    /* A number only counts with a ticked box, and a ticked box needs a number. US mobiles only, saved as +1XXXXXXXXXX. */
    if(askTel && ph){
      var dg=ph.replace(/\D/g,""); if(dg.length===11 && dg.charAt(0)==="1") dg=dg.slice(1);
      if(dg.length!==10){ flash("That mobile number does not look right. Ten digits, US numbers only.","err"); $("rsv-phone").focus(); return; }
      if(!ok){ flash("Tick the box so I can text you, or leave the number blank.","err"); $("rsv-sms").focus(); return; }
      tel="+1"+dg;
    } else if(askTel && ok){ flash("Add your mobile number, or untick the text box.","err"); $("rsv-phone").focus(); return; }
    /* Part and format (m2-live, m3-online...) so the list shows which parts and formats people want,
       plus the older names /api/lead already writes emails for. */
    var interest=picked().map(keyOf), extra=[];
    interest.forEach(function(k){ if(LEGACY[k]) extra.push(LEGACY[k]); });
    if(wholeOnline()) extra.push("self-paced");
    interest=interest.concat(extra);
    var payload={ source:"build", landing_path:location.pathname, referrer:document.referrer||null, session_id:sid(),
      utm_source:qs.get("utm_source"), utm_medium:qs.get("utm_medium"), utm_campaign:qs.get("utm_campaign"), utm_content:qs.get("utm_content"),
      email:v, gated:true, recommended_package:interest.join(","), answers:{ page:"course-v3", interest:interest, seats:state.seats } };
    if(nm) payload.name=nm;
    if(tel){ payload.phone=tel; payload.sms_consent=true; payload.sms_consent_text=SMS_TEXT; }
    var label=btn.textContent; btn.disabled=true; btn.textContent="Sending...";
    fetch("/api/lead",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)})
      .then(function(r){ btn.disabled=false; btn.textContent=label;
        if(r.ok){ $("rsv-email").value=""; $("rsv-name").value=""; $("rsv-phone").value=""; $("rsv-sms").checked=false; dr.classList.add("sent"); var d=dr.querySelector(".rsv-done .rsv-btn"); if(d) d.focus(); } else { flash(FAIL,"err"); } })
      .catch(function(){ btn.disabled=false; btn.textContent=label; flash(FAIL,"err"); });
  }

  function init(){
    if(dr) return;
    var wrap=document.createElement("div"); wrap.innerHTML=HTML;
    while(wrap.firstChild) document.body.appendChild(wrap.firstChild);
    dr=$("rsv-drawer"); scrim=$("rsv-scrim");
    [].forEach.call(dr.querySelectorAll(".rsv-ph"),function(b){ b.addEventListener("click",function(){
      var m=b.parentNode.getAttribute("data-path"); state.picks[m]=!state.picks[m]; $("rsv-msg").textContent=""; render();
    }); });
    dr.addEventListener("click",function(e){
      var f=e.target.closest("[data-fmt]");
      if(f){ var m=f.closest(".rsv-pick").getAttribute("data-path"); state.fmt[m]=f.getAttribute("data-fmt"); state.picks[m]=true; render(); return; }
      var a=e.target.closest("[data-add]");
      if(a){ var k=a.getAttribute("data-add"); state.picks[k]=true; render(); var h=dr.querySelector('[data-path="'+k+'"] .rsv-ph'); if(h) h.focus(); }
    });
    $("rsv-whole").addEventListener("click",function(){ apply("path"); render(); });
    [].forEach.call(dr.querySelectorAll("[data-rsv-step]"),function(b){ b.addEventListener("click",function(){ state.seats+=+b.getAttribute("data-rsv-step"); render(); }); });
    [].forEach.call(document.querySelectorAll("[data-rsv-close]"),function(b){ b.addEventListener("click",closeDrawer); });
    scrim.addEventListener("click",closeDrawer);
    $("rsv-submit").addEventListener("click",submit);
    ["rsv-email","rsv-name","rsv-phone"].forEach(function(id){ $(id).addEventListener("keydown",function(e){ if(e.key==="Enter") submit(); }); });
    document.addEventListener("keydown",function(e){
      if(!dr.classList.contains("on")) return;
      if(e.key==="Escape"){ closeDrawer(); return; }
      if(e.key==="Tab"){ var f=focusables(); if(!f.length) return; var a=f[0], z=f[f.length-1];
        if(e.shiftKey && document.activeElement===a){ e.preventDefault(); z.focus(); } else if(!e.shiftKey && document.activeElement===z){ e.preventDefault(); a.focus(); } }
    });
    document.addEventListener("click",function(e){
      if(e.defaultPrevented || e.button!==0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var k=targetOf(e.target); if(!k) return;
      e.preventDefault(); openDrawer(k);
    });
    function fromHash(){ if(HASH[location.hash]) openDrawer(HASH[location.hash]); }
    addEventListener("hashchange",fromHash);
    fromHash();
  }

  window.AneilReserve = {
    SEATS:SEATS, left:left, seatsText:seatsText, meter:meter, fmt:fmt, untilText:untilText,
    open:openDrawer, close:closeDrawer, setHomeMode:function(on){ homeMode=!!on; }
  };
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",init); else init();
})();
