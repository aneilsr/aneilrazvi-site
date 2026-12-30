// Vercel serverless function for aneilrazvi-site.  Path in the repo: api/lead.js
// Live URL once pushed: https://aneilrazvi.com/api/lead
//
// Called twice per visitor:
//   1. the moment they finish the questions, anonymously, with session_id
//   2. again if they hand over an email, matched on the same session_id
// The second call updates the first row rather than creating a duplicate.

export default async function handler(req, res) {
  if (req.method !== "POST") { res.setHeader("Allow","POST"); return res.status(405).json({error:"Method not allowed"}); }

  const b = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
  if (!b.session_id) return res.status(400).json({ error: "session_id required" });

  const SB = process.env.SUPABASE_URL;
  const KEY = process.env.SUPABASE_SERVICE_KEY;
  const H = { "apikey": KEY, "Authorization": `Bearer ${KEY}`, "Content-Type": "application/json" };

  const row = {
    utm_source: b.utm_source || null,
    utm_medium: b.utm_medium || null,
    utm_campaign: b.utm_campaign || null,
    utm_content: b.utm_content || null,
    referrer: b.referrer || null,
    landing_path: b.landing_path || null,
    session_id: b.session_id,
    source: b.source || "maturity-assessment",
    capability_level: b.capability_level ?? null,
    capability_label: b.capability_label || null,
    ai_level: b.ai_level ?? null,
    ai_label: b.ai_label || null,
    quadrant: b.quadrant || null,
    team_size: b.team_size || null,
    company_stage: b.company_stage || null,
    capability_breakdown: b.capability_breakdown || null,
    ai_breakdown: b.ai_breakdown || null,
    answers: b.answers || null,
    recommended_package: b.recommended_package || null,
    occupation_code: b.occupation_code || null,
    occupation_title: b.occupation_title || null,
    automation_share: b.automation_share ?? null,
    // The column is constrained to full / partial / thin. The readiness page sends
    // O*NET's numeric tier (2/1/0), which the constraint rejected silently for
    // every readiness submission ever made. Map it here, where the row is built.
    coverage_tier: (b.coverage_tier === null || b.coverage_tier === undefined)
      ? null
      : (typeof b.coverage_tier === "number"
          ? (b.coverage_tier === 2 ? "full" : b.coverage_tier === 1 ? "partial" : "thin")
          : b.coverage_tier),
    completed_at: new Date().toISOString(),
    gated: !!b.gated
  };
  if (b.email)   row.email = b.email;
  if (b.name)    row.name = b.name;
  if (b.company) row.company = b.company;
  if (b.role)    row.role = b.role;
  // Mobile number and text consent come only from the course reserve panel.
  // A number is saved only with a ticked box, along with the exact words they agreed to.
  const tel = (typeof b.phone === "string" && /^\+1\d{10}$/.test(b.phone)) ? b.phone : null;
  const texts = !!tel && b.sms_consent === true;
  if (texts) {
    row.phone = tel;
    row.sms_consent = true;
    row.sms_consent_at = new Date().toISOString();
    row.sms_consent_text = typeof b.sms_consent_text === "string" ? b.sms_consent_text.slice(0, 400) : null;
  }
  if (b.blocker) row.notes = "Stated blocker: " + b.blocker;
  if (b.gated)   row.status = "New";

  // Upsert on session_id so the anonymous row gets enriched, not duplicated.
  try {
    const r = await fetch(`${SB}/rest/v1/leads?on_conflict=session_id`, {
      method: "POST",
      headers: { ...H, "Prefer": "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify(row)
    });
    if (!r.ok) console.error("supabase upsert failed", r.status, await r.text());
  } catch (e) { console.error("supabase upsert threw", e); }

  // Only email on the gated call, and never let a mail failure block the visitor.
  let mailed = null;
  if (b.gated && b.email && process.env.RESEND_API_KEY) {
    const t = process.env.LEAD_NOTIFY_TO || "hi@aneilrazvi.com";
    // Every email this site sends comes from hi@. Fixed here on purpose, with no
    // environment override, so a stray variable can never change the sender.
    const from = "Aneil Razvi <hi@aneilrazvi.com>";
    const escH = (s) => String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    // AI adoption is lettered A to F, capability is numbered 1 to 6. A square reads 3B.
    const AIX = ["A","B","C","D","E","F"];
    const clipS = (s, n) => String(s == null ? "" : s).replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, n);
    const BOOKING = "https://cal.com/aneil-razvi/maturity-read";
    // One footer for every email a visitor receives: wordmark, phone, email, site, LinkedIn,
    // and the booking link. Same block as the Gmail signature on hi@ (29 Sep 2026).
    const SIG_HTML = `<div style="border-top:1px solid #E2E8EC;padding-top:16px">
      <a href="https://aneilrazvi.com" style="text-decoration:none"><img src="https://aneilrazvi.com/assets/email/aneil-razvi-wordmark.png" width="188" height="28" alt="Aneil Razvi" style="display:block;border:0;width:188px;height:28px;font:700 18px 'DM Serif Display',Georgia,serif;color:#0C1622"></a>
      <div style="font:400 12px/1.5 Helvetica,Arial,sans-serif;color:#6E7A85;margin-top:8px">Fractional design and AI experience leadership</div>
      <div style="font:400 13px/1.7 Helvetica,Arial,sans-serif;color:#3B4651;margin-top:4px">
        <a href="tel:+14692614282" style="color:#3B4651;text-decoration:none">469.261.4282</a> &nbsp;&middot;&nbsp;
        <a href="mailto:hi@aneilrazvi.com" style="color:#3B4651;text-decoration:none">hi@aneilrazvi.com</a><br>
        <a href="https://aneilrazvi.com" style="color:#00838F;text-decoration:none">aneilrazvi.com</a> &nbsp;&middot;&nbsp;
        <a href="https://www.linkedin.com/in/aneilrazvi" style="color:#00838F;text-decoration:none">linkedin.com/in/aneilrazvi</a><br>
        <a href="https://cal.com/aneil-razvi" style="color:#00838F;font-weight:700;text-decoration:none">Book a time: cal.com/aneil-razvi</a>
      </div>
    </div>`;
    const SIG_TEXT = [
      "Aneil Razvi",
      "Fractional design and AI experience leadership",
      "469.261.4282 · hi@aneilrazvi.com",
      "aneilrazvi.com · linkedin.com/in/aneilrazvi",
      "Book a time: https://cal.com/aneil-razvi"
    ];
    const REPORT_URL = `https://aneilrazvi.com/report.html?s=${encodeURIComponent(b.session_id || "")}`;
    const dims = (o) => o ? Object.keys(o).map(k => `${k}: ${o[k]}/5`).join(" &middot; ") : "";

    const bar = (n, w) => {
      const pct = Math.round((Number(n) || 0) / 5 * 100);
      return `<table role="presentation" cellpadding="0" cellspacing="0" style="width:${w||120}px;border-collapse:collapse"><tr>
        <td style="height:6px;background:#E2E8EC;border-radius:3px;padding:0">
          <table role="presentation" cellpadding="0" cellspacing="0" style="width:${pct}%;border-collapse:collapse"><tr>
            <td style="height:6px;background:#00BCD4;border-radius:3px;font-size:0;line-height:0">&nbsp;</td></tr></table>
        </td></tr></table>`;
    };
    const dimRows = (o, accent) => !o ? "" : Object.keys(o).map(k => `
      <tr>
        <td style="padding:4px 8px 4px 0;font:400 12px/1.35 Helvetica,Arial,sans-serif;color:#6B7280;white-space:nowrap">${k}</td>
        <td style="padding:4px 8px 4px 0;width:86px">${bar(o[k], 86).replace("#00BCD4", accent)}</td>
        <td style="padding:4px 0;font:600 12px/1.35 Helvetica,Arial,sans-serif;color:#0F1923;white-space:nowrap">${o[k]}<span style="color:#9AA5AD;font-weight:400">/5</span></td>
      </tr>`).join("");

    // The thirty-six squares, drawn as a table because Gmail strips inline SVG.
    // Same grid as the talk, the tear sheet and the result page: capability rows 6 to 1,
    // AI columns A to F, each square names the form, the orange edge is capability 1-2 with AI D-F.
    const matrixTable = () => {
      const F = [["A","A","H","B","B","B"],["A","H","H","H","B","B"],["K","K","K","H","H","H"],
                 ["A","C","K","K","K","K"],["A","A","C","C","C","C"],["A","A","C","C","C","C"]];
      const FM = { A:["Advice","#E2F4F6","#00838F"], C:["Check-up","#FCE8E0","#A63E19"], K:["Contract","#B7E6EC","#006570"],
                   H:["Hire","#00838F","#FFFFFF"], B:["Beyond buying","#0F1923","#00BCD4"] };
      const capN = ["User-Driven","Integrated","Structured","Emergent","Limited","Absent"];
      const aiN  = ["Limited","Reactive","Developing","Embedded","Leading","Symbiotic"];
      const cl = Number(b.capability_level) || 1, al = Number(b.ai_level) || 1;   // both 1-based
      let out = '<table role="presentation" cellpadding="0" cellspacing="3" style="border-collapse:separate;width:100%;table-layout:fixed">';
      out += '<tr><td style="width:21%"></td>';
      for (let c = 0; c < 6; c++) {
        out += '<td style="padding:0 0 3px;text-align:center;font:700 10px/1.25 Helvetica,Arial,sans-serif;color:#0F1923">' +
               '<span style="color:#00838F">' + AIX[c] + '</span><br>' + aiN[c] + '</td>';
      }
      out += '</tr>';
      for (let r = 0; r < 6; r++) {
        const lv = 6 - r;
        out += '<tr><td style="padding:0 6px 0 0;text-align:right;font:700 10px/1.2 Helvetica,Arial,sans-serif;color:#0F1923">' +
               capN[r] + ' <span style="color:#00838F">' + lv + '</span></td>';
        for (let c = 0; c < 6; c++) {
          const f = FM[F[r][c]], edge = (lv <= 2 && c >= 3), you = (lv === cl && c + 1 === al);
          const bd = you ? "3px solid #0F1923" : (edge ? "2px solid #E8572A" : "2px solid " + f[1]);
          out += '<td style="border:' + bd + ';background:' + f[1] + ';height:32px;padding:0 2px;text-align:center;border-radius:4px;' +
                 'font:700 9.5px/1.2 Helvetica,Arial,sans-serif;color:' + f[2] + '">' + f[0] + '</td>';
        }
        out += '</tr>';
      }
      out += '</table>';
      return out;
    };
    const _BUY = (() => {
      const F = [["A","A","H","B","B","B"],["A","H","H","H","B","B"],["K","K","K","H","H","H"],
                 ["A","C","K","K","K","K"],["A","A","C","C","C","C"],["A","A","C","C","C","C"]];
      const k = F[6 - (Number(b.capability_level) || 1)][(Number(b.ai_level) || 1) - 1];
      return { A:"advice", C:"a check-up", K:"a contract", H:"a hire", B:"nothing external" }[k] || "advice";
    })();

    const _cl = Number(b.capability_level) || 1, _al = Number(b.ai_level) || 1;
    const _gap = _cl - _al;
    const _edge = (_cl <= 2 && _al >= 4);
    const _read = _edge
      ? "You are on the orange edge. AI is built into how you work, and there is no design practice checking what it makes. That is the more dangerous imbalance: you are shipping plausible and wrong, faster than anyone can catch it."
      : _gap <= -2
      ? "Your AI adoption is running ahead of your design practice. You are not on the orange edge, but you are heading toward it. AI accelerates whatever process you already have, so the standard has to keep pace with the output."
      : _gap >= 2
      ? "Your design practice is meaningfully ahead of your AI adoption. That is the safer imbalance, but a team with your process discipline would compound AI faster than most, and is not."
      : "Your two axes are roughly in step, which is less common than it sounds. The work now is moving both together rather than letting one sprint ahead.";

    const toVisitor = `
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Serif+Display&amp;family=JetBrains+Mono:wght@500;600&amp;display=swap">
<div style="background:#F4F6F8;padding:28px 12px">
<table role="presentation" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;width:100%;background:#FFFFFF;border-radius:6px;border-collapse:separate;overflow:hidden">
  <tr><td style="background:#FFFFFF;padding:22px 34px 16px;border-bottom:2px solid #00BCD4"><table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse"><tr><td valign="middle"><a href="https://aneilrazvi.com" style="text-decoration:none"><img src="https://aneilrazvi.com/assets/email/aneil-razvi-wordmark.png" width="188" height="28" alt="Aneil Razvi" style="display:block;border:0;width:188px;height:28px;font:400 18px 'DM Serif Display',Georgia,serif;color:#0F1923"></a></td><td valign="middle" align="right" style="font:500 10px/1 'JetBrains Mono',Menlo,Consolas,monospace;letter-spacing:.16em;text-transform:uppercase;color:#00838F;white-space:nowrap">aneilrazvi.com</td></tr></table></td></tr>
  <tr><td style="padding:30px 34px 8px">
    <div style="font:500 11px/1 'JetBrains Mono',Menlo,Consolas,monospace;letter-spacing:.14em;text-transform:uppercase;color:#00838F">Your read</div>
    <h1 style="margin:12px 0 6px;font:400 27px/1.2 'DM Serif Display',Georgia,'Times New Roman',serif;color:#0F1923">${b.capability_label} capability, ${b.ai_label} on AI</h1>
    <p style="margin:10px 0 0;font:400 15px/1.65 Helvetica,Arial,sans-serif;color:#6B7280">
      Thanks for taking this. Your full read is below, and the scores are exactly what you saw on the page.
    </p>
  </td></tr>

  <tr><td style="padding:20px 34px 0">
    <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;background:#0F1923;border-radius:6px;border-collapse:collapse">
      <tr>
        <td valign="middle" style="padding:16px 8px 16px 22px;font:400 34px/1 'DM Serif Display',Georgia,serif;color:#FFFFFF;white-space:nowrap">${_cl}${AIX[_al - 1] || "A"}</td>
        <td valign="middle" style="padding:16px 22px 16px 14px;font:400 14px/1.5 Helvetica,Arial,sans-serif;color:rgba(255,255,255,.82)">
          <b style="color:#FFFFFF">Your square.</b> Capability ${_cl}, ${b.capability_label}. AI ${AIX[_al - 1] || "A"}, ${b.ai_label}. One of thirty-six.
        </td>
      </tr>
    </table>
  </td></tr>

  <tr><td style="padding:20px 34px 0">
    <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse">
      <tr>
        <td width="49%" valign="top" style="background:#E2F4F6;border-left:4px solid #00BCD4;border-radius:6px;padding:14px 16px">
          <div style="font:500 10px/1 'JetBrains Mono',Menlo,Consolas,monospace;letter-spacing:.14em;text-transform:uppercase;color:#00838F">Design capability</div>
          <div style="font:400 22px/1.15 'DM Serif Display',Georgia,serif;color:#0F1923;margin-top:5px">${b.capability_label}</div>
          <div style="font:400 13px/1.4 Helvetica,Arial,sans-serif;color:#6B7280;margin-top:3px">Level ${b.capability_level} of 6</div>
        </td>
        <td width="2%" style="font-size:0;line-height:0">&nbsp;</td>
        <td width="49%" valign="top" style="background:#FCE8E0;border-left:4px solid #E8572A;border-radius:6px;padding:14px 16px">
          <div style="font:500 10px/1 'JetBrains Mono',Menlo,Consolas,monospace;letter-spacing:.14em;text-transform:uppercase;color:#A63E19">AI adoption</div>
          <div style="font:400 22px/1.15 'DM Serif Display',Georgia,serif;color:#0F1923;margin-top:5px">${b.ai_label}</div>
          <div style="font:400 13px/1.4 Helvetica,Arial,sans-serif;color:#6B7280;margin-top:3px">Level ${AIX[_al - 1] || "A"} on the A to F scale</div>
        </td>
      </tr>
    </table>
  </td></tr>

  <tr><td style="padding:24px 34px 0">
    <div style="font:500 11px/1 'JetBrains Mono',Menlo,Consolas,monospace;letter-spacing:.14em;text-transform:uppercase;color:#6B7280;padding-bottom:10px">Your square, on the thirty-six</div>
    ${matrixTable()}
    <p style="margin:12px 0 0;font:400 13px/1.6 Helvetica,Arial,sans-serif;color:#9AA5AD">
      Capability up the side, AI adoption across the top, and each square names what the next dollar buys. The dark outline is your square, and it says <b style="color:#0F1923">${_BUY}</b>. The orange edge is where AI has run ahead of design.
    </p>
    <p style="margin:12px 0 0;font:400 14px/1.65 Helvetica,Arial,sans-serif;color:#3B4651">${_read}</p>
  </td></tr>

  <tr><td style="padding:22px 34px 0">
    <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse">
      <tr>
        <td width="49%" valign="top">
          <div style="font:500 10px/1 'JetBrains Mono',Menlo,Consolas,monospace;letter-spacing:.14em;text-transform:uppercase;color:#00838F;padding-bottom:9px">Design capability</div>
          <table role="presentation" cellpadding="0" cellspacing="0" style="border-collapse:collapse">${dimRows(b.capability_breakdown, "#00BCD4")}</table>
        </td>
        <td width="2%" style="font-size:0;line-height:0">&nbsp;</td>
        <td width="49%" valign="top">
          <div style="font:500 10px/1 'JetBrains Mono',Menlo,Consolas,monospace;letter-spacing:.14em;text-transform:uppercase;color:#A63E19;padding-bottom:9px">AI adoption</div>
          <table role="presentation" cellpadding="0" cellspacing="0" style="border-collapse:collapse">${dimRows(b.ai_breakdown, "#E8572A")}</table>
        </td>
      </tr>
    </table>
    <p style="margin:14px 0 0;font:400 13px/1.6 Helvetica,Arial,sans-serif;color:#9AA5AD">The low bars are where the work is.</p>
  </td></tr>

  <tr><td style="padding:24px 34px 0">
    <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;background:#0F1923;border-radius:6px;border-collapse:collapse">
      <tr><td style="padding:22px 24px">
        <div style="font:500 10px/1 'JetBrains Mono',Menlo,Consolas,monospace;letter-spacing:.14em;text-transform:uppercase;color:#00BCD4">Best fit for where you are</div>
        <div style="font:400 23px/1.2 'DM Serif Display',Georgia,serif;color:#FFFFFF;margin:8px 0 10px">${b.recommended_package}</div>
        <p style="margin:0 0 16px;font:400 14px/1.6 Helvetica,Arial,sans-serif;color:rgba(255,255,255,.7)">
          Ranked against your answers, not a generic order. If that looks close to right, I would like to work with you on it. Twenty minutes, no pitch, and I will tell you honestly if the answer is that you do not need me yet.
        </p>
        <a href="${BOOKING}" style="display:inline-block;background:#00BCD4;color:#0F1923;font:600 13px/1 'JetBrains Mono',Menlo,Consolas,monospace;letter-spacing:.06em;text-transform:uppercase;padding:14px 22px;border-radius:4px;text-decoration:none">Book a quick intro call</a>
        <a href="${REPORT_URL}" style="display:inline-block;margin-left:10px;color:#00BCD4;font:600 14px/1 Helvetica,Arial,sans-serif;padding:13px 4px;text-decoration:none;border-bottom:1px solid rgba(0,188,212,.45)">Or open your full read</a>
      </td></tr>
    </table>
  </td></tr>

  <tr><td style="padding:16px 34px 0">
    <p style="margin:0;font:400 14px/1.65 Helvetica,Arial,sans-serif;color:#6B7280">
      Not ready for a call? Reply to this email with what you are building and I will send the tear sheet for your band, written for where you actually sit rather than in general. No list, no sequence.
    </p>
  </td></tr>

  <tr><td style="padding:22px 34px 30px">
    <p style="margin:0 0 14px;font:400 13px/1.6 Helvetica,Arial,sans-serif;color:#9AA5AD">
      Your full read, with both charts and the engagement detail, lives at
      <a href="${REPORT_URL}" style="color:#00838F;text-decoration:none">this link</a>. It is yours to keep and it prints to a PDF.
    </p>
    ${SIG_HTML}
  </td></tr>
</table>
</div>`;

    const toAneil = `<div style="background:#F4F6F8;padding:24px 12px">
<table role="presentation" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;width:100%;background:#FFFFFF;border-radius:6px;border-collapse:separate;overflow:hidden">
  <tr><td style="background:#FFFFFF;padding:22px 34px 16px;border-bottom:2px solid #00BCD4"><table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse"><tr><td valign="middle"><a href="https://aneilrazvi.com" style="text-decoration:none"><img src="https://aneilrazvi.com/assets/email/aneil-razvi-wordmark.png" width="188" height="28" alt="Aneil Razvi" style="display:block;border:0;width:188px;height:28px;font:400 18px 'DM Serif Display',Georgia,serif;color:#0F1923"></a></td><td valign="middle" align="right" style="font:500 10px/1 'JetBrains Mono',Menlo,Consolas,monospace;letter-spacing:.16em;text-transform:uppercase;color:#00838F;white-space:nowrap">aneilrazvi.com</td></tr></table></td></tr>
  <tr><td style="padding:26px 30px 6px">
    <div style="font:500 11px/1 'JetBrains Mono',Menlo,Consolas,monospace;letter-spacing:.14em;text-transform:uppercase;color:#00838F">New lead &middot; maturity assessment</div>
    <h1 style="margin:11px 0 0;font:400 25px/1.25 'DM Serif Display',Georgia,'Times New Roman',serif;color:#0F1923">${b.name || "Someone"}${b.company ? " at " + b.company : ""}</h1>
    <div style="margin:6px 0 0;font:400 14px/1.5 Helvetica,Arial,sans-serif"><a href="mailto:${b.email}" style="color:#00838F;text-decoration:none">${b.email}</a></div>
  </td></tr>

  <tr><td style="padding:18px 30px 0">
    <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;background:#0F1923;border-radius:6px;border-collapse:collapse">
      <tr>
        <td valign="middle" style="padding:14px 6px 14px 20px;font:400 30px/1 'DM Serif Display',Georgia,serif;color:#FFFFFF;white-space:nowrap">${_cl}${AIX[_al - 1] || "A"}</td>
        <td valign="middle" style="padding:14px 20px 14px 12px;font:400 13.5px/1.5 Helvetica,Arial,sans-serif;color:rgba(255,255,255,.82)">
          <b style="color:#FFFFFF">${b.capability_label}</b> capability, <b style="color:#FFFFFF">${b.ai_label}</b> on AI
        </td>
      </tr>
    </table>
  </td></tr>

  <tr><td style="padding:20px 30px 0">
    <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;font:400 14px/1.5 Helvetica,Arial,sans-serif">
      <tr><td style="padding:7px 0;border-bottom:1px solid #E2E8EC;color:#6B7280;width:38%">Role</td><td style="padding:7px 0;border-bottom:1px solid #E2E8EC;color:#0F1923">${b.role || "not given"}</td></tr>
      <tr><td style="padding:7px 0;border-bottom:1px solid #E2E8EC;color:#6B7280">Designers</td><td style="padding:7px 0;border-bottom:1px solid #E2E8EC;color:#0F1923">${b.team_size || "not given"}</td></tr>
      <tr><td style="padding:7px 0;border-bottom:1px solid #E2E8EC;color:#6B7280">Stage</td><td style="padding:7px 0;border-bottom:1px solid #E2E8EC;color:#0F1923">${b.company_stage || "not given"}</td></tr>
    </table>
  </td></tr>

  ${b.blocker ? `<tr><td style="padding:18px 30px 0">
    <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;background:#FCE8E0;border-radius:6px;border-collapse:collapse">
      <tr><td style="padding:14px 18px;border-left:4px solid #E8572A">
        <div style="font:500 10px/1 'JetBrains Mono',Menlo,Consolas,monospace;letter-spacing:.14em;text-transform:uppercase;color:#A63E19">What they said is in the way</div>
        <div style="margin-top:6px;font:400 15px/1.5 'DM Serif Display',Georgia,serif;color:#0F1923">${b.blocker}</div>
      </td></tr>
    </table>
  </td></tr>` : ""}

  <tr><td style="padding:20px 30px 0">
    <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse">
      <tr>
        <td width="49%" valign="top">
          <div style="font:500 10px/1 'JetBrains Mono',Menlo,Consolas,monospace;letter-spacing:.14em;text-transform:uppercase;color:#00838F;padding-bottom:9px">Design capability</div>
          <table role="presentation" cellpadding="0" cellspacing="0" style="border-collapse:collapse">${dimRows(b.capability_breakdown, "#00BCD4")}</table>
        </td>
        <td width="2%" style="font-size:0;line-height:0">&nbsp;</td>
        <td width="49%" valign="top">
          <div style="font:500 10px/1 'JetBrains Mono',Menlo,Consolas,monospace;letter-spacing:.14em;text-transform:uppercase;color:#A63E19;padding-bottom:9px">AI adoption</div>
          <table role="presentation" cellpadding="0" cellspacing="0" style="border-collapse:collapse">${dimRows(b.ai_breakdown, "#E8572A")}</table>
        </td>
      </tr>
    </table>
  </td></tr>

  <tr><td style="padding:22px 30px 0">
    <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;background:#0F1923;border-radius:6px;border-collapse:collapse">
      <tr><td style="padding:20px 22px">
        <div style="font:500 10px/1 'JetBrains Mono',Menlo,Consolas,monospace;letter-spacing:.14em;text-transform:uppercase;color:#00BCD4">Ranked best fit</div>
        <div style="font:400 22px/1.25 'DM Serif Display',Georgia,serif;color:#FFFFFF;margin:7px 0 10px">${b.recommended_package}</div>
        <p style="margin:0;font:400 13.5px/1.6 Helvetica,Arial,sans-serif;color:rgba(255,255,255,.72)">Pull the tear sheet for this band before you reply. They were told to expect the written read now and the tear sheet if they answer.</p>
      </td></tr>
    </table>
  </td></tr>

  <tr><td style="padding:18px 30px 26px">
    <div style="font:400 12px/1.5 Helvetica,Arial,sans-serif;color:#9AA5AD">Session ${b.session_id || "unknown"}${b.utm_source ? " &middot; via " + b.utm_source : ""}</div>
  </td></tr>
</table>
</div>`;

    const isReadiness = (b.source === "readiness");
    const occ   = b.occupation_title || "your occupation";
    const shareN = (b.automation_share === null || b.automation_share === undefined)
      ? null : Number(b.automation_share);
    const tierW = b.coverage_tier === 2 ? "full" : (b.coverage_tier === 1 ? "partial" : "thin");
    const tasks = Array.isArray(b.top_tasks) ? b.top_tasks.slice(0, 6) : [];

    const shareLine = shareN === null
      ? `The Anthropic Economic Index does not publish a figure for ${escH(occ)} yet, so there is no number to give you. That is coverage, not safety, and it is worth knowing which one you are looking at.`
      : `Of the AI conversations recorded against this kind of work, <b>${shareN}%</b> looked like automation, AI completing the task, rather than augmentation, a person working with AI alongside them.`;

    const taskRows = tasks.length ? tasks.map(t =>
      `<tr><td style="padding:9px 0;border-bottom:1px solid #E2E8EC;font:400 13.5px/1.45 Helvetica,Arial,sans-serif;color:#0F1923">${String(t.label || "").replace(/[<&]/g, "")}</td>` +
      `<td style="padding:9px 0 9px 14px;border-bottom:1px solid #E2E8EC;text-align:right;white-space:nowrap;font:700 13.5px/1.45 Helvetica,Arial,sans-serif;color:${(t.pct === null || t.pct === undefined) ? "#9AA5AD" : (Number(t.pct) >= 50 ? "#C2621B" : "#00838F")}">${(t.pct === null || t.pct === undefined) ? "no data" : Number(t.pct) + "%"}</td></tr>`
    ).join("") : "";

    // ---- readiness: the ninety days and the prompt ----
    // The page promises "the same read as an email you can keep", and the page's
    // read includes a ninety day plan and a prompt carrying the visitor's results.
    // Both are rebuilt here from the same structured fields the page used, so the
    // email carries what the page showed. Keep readinessMoves() and
    // readinessPrompt() in step with moves() and promptText() in readiness.html.
    // Built server side on purpose: this endpoint mails whatever address is typed
    // into the form, so it must never relay free text supplied by the browser.
    const rTier = typeof b.coverage_tier === "number"
      ? b.coverage_tier
      : ({ full: 2, partial: 1, thin: 0 }[b.coverage_tier] ?? 0);
    const rTasks = (Array.isArray(b.top_tasks) ? b.top_tasks : []).slice(0, 12).map(x => ({
      label: clipS(x && x.label, 300),
      pct: (x && x.pct !== null && x.pct !== undefined && isFinite(Number(x.pct))) ? Number(x.pct) : null
    })).filter(x => x.label);
    const rMatched = Number.isFinite(Number(b.matched)) ? Number(b.matched) : null;
    const rTotal   = Number.isFinite(Number(b.total))   ? Number(b.total)   : null;

    const readinessMoves = () => {
      const coverageNote = rTier === 2
        ? "Every task above carries its own measurement, so the ranking is real rather than inferred."
        : (rTier === 1
          ? "Only some of your tasks were measured individually, so treat the ranking as a sample, not a census."
          : "Almost none of your tasks were measured individually. Treat every number here as thin, and weight your own log far above it.");
      return [
        ["Days 1-30",  "Log what you actually spend time on, against the task list above. Then pick one repeatable task and run it twice, with AI and without, using the same standard for what counts as finished. Record time, mistakes, and how long review took. " + coverageNote],
        ["Days 31-60", "Take the one version that measurably won and make it routine, with a human checking the output. Spend only the time you actually measured, not the time you hoped for."],
        ["Days 61-90", "Write down the before and the after. Teach it to one other person. Then redo your own numbers from the hours you now have rather than the ones you assumed at the start."]
      ];
    };

    const SOURCE_LINE = "Source: O*NET 31.0 (US Department of Labor, CC BY 4.0) and the Anthropic Economic Index, "
      + "2026-06-26 release (CC BY). Occupation match, task ranking and framing by Aneil Razvi, aneilrazvi.com.";

    const readinessPrompt = () => {
      const L = [];
      L.push(`I am a ${clipS(b.occupation_title, 200) || "person in my occupation"}${b.occupation_code ? " (O*NET " + clipS(b.occupation_code, 20) + ")" : ""}.`);
      L.push("");
      L.push("Public data on my occupation:");
      L.push(shareN === null
        ? "- Automation share: no figure is published for this occupation yet. That is missing data, not safety."
        : `- Automation share: ${shareN} percent of recorded AI use on this kind of work looked like automation, meaning AI completing the task, rather than augmentation, meaning a person working with AI.`);
      if (rTotal !== null && rMatched !== null)
        L.push(`- Task coverage: ${rMatched} of ${rTotal} O*NET tasks for this occupation were measured individually.`);
      if (rTasks.length) {
        L.push("");
        L.push("My tasks, most automated first:");
        rTasks.forEach((x, i) => L.push(`${i + 1}. ${x.label}${x.pct === null ? " (no figure)" : " (" + x.pct + " percent)"}`));
      }
      L.push("");
      L.push("Framing you must not skip:");
      L.push("- These percentages describe how people use AI on this kind of work today. They are not a forecast, not a probability my job disappears, and not a measure of how much of my work AI is capable of doing.");
      L.push("- A task with no figure is unmeasured, not safe.");
      L.push("- You do not know my real hours, my employer, or my performance. Do not assume a forty hour week and do not allocate hours you have not asked me for.");
      L.push("- Do not tell me my job is safe and do not tell me it is doomed.");
      L.push("");
      L.push("What I want from you, in this order:");
      L.push("1. Ask me which of these tasks I actually spend time on and roughly how many hours a week each one takes. Stop and wait for my answer.");
      L.push("2. Then help me design a thirty day measurement. Pick one repeatable task with me. Define how I run it with and without AI against the same standard for finished, and exactly what I record: time, mistakes, review effort, and any confidentiality limit that applies.");
      L.push("3. I will come back in thirty days with real numbers. Then help me decide what becomes routine and what I drop.");
      L.push("");
      L.push(SOURCE_LINE);
      return L.join("\n");
    };

    const rMoves  = readinessMoves();
    const rPrompt = readinessPrompt();
    const movesRows = rMoves.map(m => `<tr>
        <td valign="top" style="padding:10px 14px 10px 0;border-bottom:1px solid #E2E8EC;white-space:nowrap;font:700 13px/1.5 Helvetica,Arial,sans-serif;color:#00838F">${m[0]}</td>
        <td valign="top" style="padding:10px 0;border-bottom:1px solid #E2E8EC;font:400 13.5px/1.55 Helvetica,Arial,sans-serif;color:#0F1923">${escH(m[1])}</td></tr>`).join("");

    const textVisitorReadiness = [
      `THE AI READINESS READ: ${clipS(occ, 200)}`,
      "",
      shareN === null
        ? `The Anthropic Economic Index does not publish a figure for ${clipS(occ, 200)} yet. That is coverage, not safety.`
        : `Of the AI conversations recorded against this kind of work, ${shareN}% looked like automation, AI completing the task, rather than augmentation, a person working with AI alongside them.`,
      "",
      "This describes how people use AI today. It is not a forecast, not a probability your job disappears, and not a measure of how much of the work AI can do.",
      ...(rTasks.length ? ["", "YOUR TASKS, MOST AUTOMATED FIRST", ...rTasks.map(x => `- ${x.label} (${x.pct === null ? "no data" : x.pct + "%"})`)] : []),
      "",
      "YOUR NINETY DAYS",
      ...rMoves.map(m => `${m[0]}. ${m[1]}`),
      "",
      "YOUR PROMPT, READY TO PASTE",
      "Copy everything between the lines into Claude, ChatGPT or whichever assistant you use.",
      "----------------------------------------",
      rPrompt,
      "----------------------------------------",
      "",
      "Your company has a level too. Fifteen questions, about four minutes: https://aneilrazvi.com/maturity.html",
      "",
      "If any of this landed badly, reply and tell me what you do. I read every one.",
      "",
      ...SIG_TEXT
    ].join("\n");

    const toVisitorReadiness = `
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Serif+Display&amp;family=JetBrains+Mono:wght@500;600&amp;display=swap">
<div style="background:#F4F6F8;padding:28px 12px">
<table role="presentation" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;width:100%;background:#FFFFFF;border-radius:6px;border-collapse:separate;overflow:hidden">
  <tr><td style="background:#FFFFFF;padding:22px 34px 16px;border-bottom:2px solid #00BCD4"><table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse"><tr><td valign="middle"><a href="https://aneilrazvi.com" style="text-decoration:none"><img src="https://aneilrazvi.com/assets/email/aneil-razvi-wordmark.png" width="188" height="28" alt="Aneil Razvi" style="display:block;border:0;width:188px;height:28px;font:400 18px 'DM Serif Display',Georgia,serif;color:#0F1923"></a></td><td valign="middle" align="right" style="font:500 10px/1 'JetBrains Mono',Menlo,Consolas,monospace;letter-spacing:.16em;text-transform:uppercase;color:#00838F;white-space:nowrap">aneilrazvi.com</td></tr></table></td></tr>
  <tr><td style="padding:30px 34px 8px">
    <div style="font:500 11px/1 'JetBrains Mono',Menlo,Consolas,monospace;letter-spacing:.14em;text-transform:uppercase;color:#00838F">The AI readiness read</div>
    <h1 style="margin:12px 0 6px;font:400 27px/1.25 'DM Serif Display',Georgia,'Times New Roman',serif;color:#0F1923">${escH(occ)}</h1>
    <p style="margin:10px 0 0;font:400 15px/1.65 Helvetica,Arial,sans-serif;color:#3B4651">${shareLine}</p>
    <p style="margin:12px 0 0;font:400 14px/1.6 Helvetica,Arial,sans-serif;color:#6B7280">
      This is a description of how people use AI today. It is not a forecast, not a probability your job disappears, and not a measure of how much of the work AI can do. Coverage for this occupation is <b style="color:#0F1923">${tierW}</b>.
    </p>
  </td></tr>
  ${taskRows ? `<tr><td style="padding:22px 34px 0">
    <div style="font:500 11px/1 'JetBrains Mono',Menlo,Consolas,monospace;letter-spacing:.14em;text-transform:uppercase;color:#6B7280;padding-bottom:6px">Your tasks, most automated first</div>
    <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse">${taskRows}</table>
    <p style="margin:12px 0 0;font:400 13px/1.6 Helvetica,Arial,sans-serif;color:#9AA5AD">The full list, with every task and every source, is on the page you came from.</p>
  </td></tr>` : ""}
  <tr><td style="padding:26px 34px 0">
    <div style="font:500 11px/1 'JetBrains Mono',Menlo,Consolas,monospace;letter-spacing:.14em;text-transform:uppercase;color:#6B7280;padding-bottom:4px">Your ninety days</div>
    <p style="margin:6px 0 4px;font:400 13.5px/1.6 Helvetica,Arial,sans-serif;color:#6B7280">A number is not a plan, and nobody knows your actual week except you. This is the ninety days that would tell you what is really true for your job.</p>
    <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse">${movesRows}</table>
  </td></tr>
  <tr><td style="padding:26px 34px 0">
    <div style="font:500 11px/1 'JetBrains Mono',Menlo,Consolas,monospace;letter-spacing:.14em;text-transform:uppercase;color:#6B7280;padding-bottom:4px">Your prompt, ready to paste</div>
    <p style="margin:6px 0 10px;font:400 13.5px/1.6 Helvetica,Arial,sans-serif;color:#6B7280">Copy everything in the box into Claude, ChatGPT or whichever assistant you use. It carries your own results, so the assistant starts from your data rather than a guess.</p>
    <div style="background:#F4F6F8;border:1px solid #E2E8EC;border-radius:6px;padding:16px 18px;font:400 12.5px/1.6 Menlo,Consolas,'Courier New',monospace;color:#0F1923;word-break:break-word">${escH(rPrompt).replace(/\n/g, "<br>")}</div>
  </td></tr>
  <tr><td style="padding:24px 34px 0">
    <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;background:#0F1923;border-radius:6px;border-collapse:collapse">
      <tr><td style="padding:22px 24px">
        <div style="font:500 10px/1 'JetBrains Mono',Menlo,Consolas,monospace;letter-spacing:.14em;text-transform:uppercase;color:#00BCD4">The other half of this</div>
        <div style="font:400 22px/1.25 'DM Serif Display',Georgia,serif;color:#FFFFFF;margin:8px 0 10px">Your company has a level too</div>
        <p style="margin:0 0 16px;font:400 14px/1.6 Helvetica,Arial,sans-serif;color:rgba(255,255,255,.72)">
          This read is about your tasks. There is a companion read for the organization you work in, scoring how mature its design practice is against how far AI has actually moved into it. Fifteen questions, about four minutes.
        </p>
        <a href="https://aneilrazvi.com/maturity.html" style="display:inline-block;background:#00BCD4;color:#0F1923;font:600 13px/1 'JetBrains Mono',Menlo,Consolas,monospace;letter-spacing:.06em;text-transform:uppercase;padding:14px 22px;border-radius:4px;text-decoration:none">Take the organizational read</a>
      </td></tr>
    </table>
  </td></tr>
  <tr><td style="padding:16px 34px 0">
    <p style="margin:0;font:400 14px/1.65 Helvetica,Arial,sans-serif;color:#6B7280">
      If any of this landed badly, reply and tell me what you do. I read every one, and I would rather talk it through than leave you with a percentage.
    </p>
  </td></tr>
  <tr><td style="padding:22px 34px 30px">
    ${SIG_HTML}
  </td></tr>
</table>
</div>`;

    const toAneilReadiness = `<div style="background:#F4F6F8;padding:24px 12px">
<table role="presentation" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;width:100%;background:#FFFFFF;border-radius:6px;border-collapse:separate;overflow:hidden">
  <tr><td style="background:#FFFFFF;padding:22px 34px 16px;border-bottom:2px solid #00BCD4"><table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse"><tr><td valign="middle"><a href="https://aneilrazvi.com" style="text-decoration:none"><img src="https://aneilrazvi.com/assets/email/aneil-razvi-wordmark.png" width="188" height="28" alt="Aneil Razvi" style="display:block;border:0;width:188px;height:28px;font:400 18px 'DM Serif Display',Georgia,serif;color:#0F1923"></a></td><td valign="middle" align="right" style="font:500 10px/1 'JetBrains Mono',Menlo,Consolas,monospace;letter-spacing:.16em;text-transform:uppercase;color:#00838F;white-space:nowrap">aneilrazvi.com</td></tr></table></td></tr>
  <tr><td style="padding:26px 30px 6px">
    <div style="font:500 11px/1 'JetBrains Mono',Menlo,Consolas,monospace;letter-spacing:.14em;text-transform:uppercase;color:#00838F">Readiness lookup</div>
    <h1 style="margin:11px 0 0;font:400 25px/1.25 'DM Serif Display',Georgia,'Times New Roman',serif;color:#0F1923">${escH(occ)}</h1>
    <div style="margin:6px 0 0;font:400 14px/1.5 Helvetica,Arial,sans-serif;color:#6B7280">${b.name ? b.name + " &middot; " : ""}<a href="mailto:${b.email}" style="color:#00838F;text-decoration:none">${b.email}</a></div>
  </td></tr>

  <tr><td style="padding:18px 30px 0">
    <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;background:${shareN === null ? "#6B7280" : "#A63E19"};border-radius:6px;border-collapse:collapse">
      <tr>
        <td valign="middle" style="padding:14px 6px 14px 20px;font:400 30px/1 'DM Serif Display',Georgia,serif;color:#FFFFFF;white-space:nowrap">${shareN === null ? "&mdash;" : shareN + "%"}</td>
        <td valign="middle" style="padding:14px 20px 14px 12px;font:400 13.5px/1.5 Helvetica,Arial,sans-serif;color:rgba(255,255,255,.85)">
          ${shareN === null ? "No figure published for this occupation" : "of recorded AI use on this work looked like automation"}
        </td>
      </tr>
    </table>
  </td></tr>

  <tr><td style="padding:20px 30px 0">
    <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;font:400 14px/1.5 Helvetica,Arial,sans-serif">
      <tr><td style="padding:7px 0;border-bottom:1px solid #E2E8EC;color:#6B7280;width:38%">They typed</td><td style="padding:7px 0;border-bottom:1px solid #E2E8EC;color:#0F1923">${(b.typed || "not recorded").toString().replace(/[<&]/g, "")}</td></tr>
      <tr><td style="padding:7px 0;border-bottom:1px solid #E2E8EC;color:#6B7280">O*NET code</td><td style="padding:7px 0;border-bottom:1px solid #E2E8EC;color:#0F1923">${b.occupation_code || "none"}</td></tr>
      <tr><td style="padding:7px 0;border-bottom:1px solid #E2E8EC;color:#6B7280">Coverage</td><td style="padding:7px 0;border-bottom:1px solid #E2E8EC;color:#0F1923">${tierW}</td></tr>
    </table>
  </td></tr>

  ${taskRows ? `<tr><td style="padding:20px 30px 0">
    <div style="font:500 10px/1 'JetBrains Mono',Menlo,Consolas,monospace;letter-spacing:.14em;text-transform:uppercase;color:#6B7280;padding-bottom:6px">What they saw, most automated first</div>
    <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse">${taskRows}</table>
  </td></tr>` : ""}

  <tr><td style="padding:20px 30px 0">
    <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;background:#F4F6F8;border-radius:6px;border:1px dashed #CBD5DB;border-collapse:separate">
      <tr><td style="padding:14px 18px;font:400 13.5px/1.6 Helvetica,Arial,sans-serif;color:#3B4651">
        <b style="color:#0F1923">This is a person, not a company.</b> A readiness lookup is someone asking what AI is doing to their own job. Do not pitch a retainer. If you reply at all, reply about their work.
      </td></tr>
    </table>
  </td></tr>

  <tr><td style="padding:18px 30px 26px">
    <div style="font:400 12px/1.5 Helvetica,Arial,sans-serif;color:#9AA5AD">Session ${b.session_id || "unknown"}${b.utm_source ? " &middot; via " + b.utm_source : ""}</div>
  </td></tr>
</table>
</div>`;

    // ---- /build : course waiting list. No scores, no read, just a confirmation. ----
    const isBuild = (b.source === "build");

    const bAns = (b.answers && typeof b.answers === "object") ? b.answers : {};
    const bInt = Array.isArray(bAns.interest) ? bAns.interest : [];
    const bScope = (bAns.scope && typeof bAns.scope === "object") ? bAns.scope : null;
    const wantsCohort = bInt.includes("founding-cohort");
    const wantsSelf = bInt.includes("self-paced");
    const wantsRoom = bInt.includes("in-person");
    const wantsPaper = bInt.includes("paper-day");
    const wantsHome = bInt.includes("paper-day-home");
    const wantsBuild = bInt.includes("build-cohort");
    const wantsOnline = !wantsSelf && ["m2-online","m3-online","m4-online","m4-workshop"].some(k => bInt.includes(k));
    const bP = "margin:10px 0 0;font:400 15px/1.65 Helvetica,Arial,sans-serif;color:#3B4651";
    const bLab = "font:500 11px/1 'JetBrains Mono',Menlo,Consolas,monospace;letter-spacing:.14em;text-transform:uppercase;color:#00838F;margin:16px 0 6px";
    const bH2 = "margin:0 0 4px;font:400 19px/1.3 'DM Serif Display',Georgia,'Times New Roman',serif;color:#0F1923";
    const bBtn = "display:inline-block;margin-top:12px;background:#00BCD4;color:#0F1923;font:600 13px/1 'JetBrains Mono',Menlo,Consolas,monospace;letter-spacing:.06em;text-transform:uppercase;text-decoration:none;padding:13px 20px;border-radius:4px";
    const bWho = { me: "You", team: "Someone on your team", customers: "One of your customers", community: "Someone in your group" };
    const bSize = { small: "Small. A few weekends on paper and a first version you can click.",
                    medium: "Medium. A few weeks of evenings. Paper first will save you most of them.",
                    big: "Big. Very doable, but plan the hardest part on paper before anything gets built." };
    let bScopeHtml = "";
    if (bScope) {
      const who = bWho[bScope.who] || "Someone";
      const doneLC = bScope.done ? (/^[A-Z][a-z]/.test(bScope.done) ? bScope.done.charAt(0).toLowerCase() + bScope.done.slice(1) : bScope.done) : "";
      const doneLine = bScope.done ? `${escH(who)} can ${escH(doneLC)}, without asking you how.` : "Not written yet. That is the first thing to fix, and it is step 1 of the course.";
      const screens = Array.isArray(bScope.screens) ? bScope.screens.slice(0, 5).map(x => `<li style="margin:3px 0">${escH(x)}</li>`).join("") : "";
      bScopeHtml = `
  <tr><td style="padding:6px 34px 4px">
    <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border:2px dashed #00BCD4;border-radius:6px;border-collapse:separate">
      <tr><td style="padding:16px 18px 18px;font:400 14.5px/1.6 Helvetica,Arial,sans-serif;color:#0F1923">
        <div style="${bH2}">Your paper scope</div>
        ${bScope.idea ? `<div style="color:#6B7280;font-size:13.5px">${escH(bScope.idea)}</div>` : ""}
        <div style="${bLab}">Done looks like</div><div>${doneLine}</div>
        ${screens ? `<div style="${bLab}">Sketch these first</div><ol style="margin:0;padding-left:20px">${screens}</ol>` : ""}
        ${bSize[bScope.size] ? `<div style="${bLab}">How big it is</div><div>${bSize[bScope.size]}</div>` : ""}
        ${bScope.today ? `<div style="${bLab}">What you're up against</div><div>Today they use ${escH(bScope.today)}. Your app has to be easier than that, or they won't switch.</div>` : ""}
      </td></tr>
    </table>
  </td></tr>`;
    }
    const IDEA_MAP_PROMPT = [
      "I have an idea I have been carrying around and I want to find out where I actually am with it, not be told it is great.",
      "",
      "Work through this with me in order. Do NOT design, name, or plan anything until you have asked me the questions in step 1 and I have answered them.",
      "",
      "STEP 1. Ask me these, one at a time, and wait for my answer each time:",
      "  a. In one or two plain sentences, what is the idea?",
      "  b. Who is one real person this is for? Describe them, not a market segment.",
      "  c. What do they do today instead? Even if the answer is nothing.",
      "  d. How long have you been thinking about this, and what has stopped you so far?",
      "",
      "STEP 2. Split what I told you into three lists and show them to me:",
      "  KNOWN: things I have actually seen, tested, or been told by a real person.",
      "  ASSUMED: things I believe but have not checked. Be blunt. Most of it will be here.",
      "  UNKNOWABLE YET: things nobody could know at this stage. Do not guess to fill this in.",
      "  If a list is short, say so rather than padding it.",
      "",
      "STEP 3. Name the three assumptions the whole idea rests on. If any of the three turns out to be wrong, the idea changes shape or dies. Rank them by how cheap they are to test.",
      "",
      "STEP 4. Describe the smallest version of this that would prove or kill assumption number one. Give me the cost in HOURS of my time, not in money, and assume I have no budget and no team.",
      "",
      "STEP 5. Give me exactly one thing to do in the next seven days. One. Make it something I can finish.",
      "",
      "RULES for how you answer:",
      "- Do not tell me the idea is great. Tell me what is load bearing and what is decoration.",
      "- If I have not given you enough to answer something, say that instead of inventing it.",
      "- Assume I have no money to build this. Free and slow beats funded and imaginary.",
      "- Keep it under 600 words after step 1.",
      "",
      "Source: this framing is by Aneil Razvi, aneilrazvi.com."
    ].join("\n");
    const bStep = "margin:6px 0 0;font:400 14.5px/1.6 Helvetica,Arial,sans-serif;color:#3B4651";
    // Parked 10 Oct 2026: the idea map prompt is course pre-work now, not a free email. Set to true to bring it back.
    const SEND_IDEA_MAP = false;
    const bIdeaMap = (SEND_IDEA_MAP && (bScope || bInt.includes("scope"))) ? `
  <tr><td style="padding:16px 34px 4px">
    <div style="${bH2}">Pressure-test it: the idea map</div>
    <p style="${bP}">This is a prompt: a set of instructions you give to an AI assistant. It asks you hard questions about your idea, then sorts what you actually know from what you are guessing.</p>
    <div style="${bLab}">How to use it</div>
    <p style="${bStep}"><b>1.</b> Copy everything inside the grey box below, from "I have an idea" down to the last line.</p>
    <p style="${bStep}"><b>2.</b> Open <a href="https://chatgpt.com" style="color:#00838F">ChatGPT</a> or <a href="https://claude.ai" style="color:#00838F">Claude</a>, start a new chat, and paste it in.</p>
    <p style="${bStep}"><b>3.</b> Answer its questions one at a time.${bScope && bScope.idea ? ` For the first one, you can start with what you wrote: "${escH(bScope.idea)}"` : ""}</p>
    <div style="${bLab}">Copy everything in this box</div>
    <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;background:#F4F6F8;border:1px solid #CBD5DB;border-radius:6px;border-collapse:separate">
      <tr><td style="padding:14px 16px;font:400 13px/1.55 Menlo,Consolas,'Courier New',monospace;color:#0F1923;white-space:pre-wrap;word-break:break-word">${escH(IDEA_MAP_PROMPT)}</td></tr>
    </table>
    <p style="margin:10px 0 0;font:400 13px/1.55 Helvetica,Arial,sans-serif;color:#6B7280">On a phone? <a href="https://aneilrazvi.com/idea-map.html" style="color:#00838F">Open the idea map on the site</a>, where one button copies it for you.</p>
  </td></tr>` : "";
    const bCohort = wantsCohort ? `
  <tr><td style="padding:14px 34px 4px">
    <div style="${bH2}">Your founding seat</div>
    <p style="${bP}">The founding cohort is now the Build cohort: Part 3 of the path, Build with AI, live on video on Saturday mornings, right after the first Sketch to Ship. Same founding price, $897 or two payments of $459, with a full refund until session 2. It starts with Sketch to Ship, where your idea goes on paper and gets tested, and what you pay for Sketch to Ship counts toward the cohort. You will get the dates first. Any question before then, just reply to this email.</p>
  </td></tr>` : "";
    const bSelf = wantsSelf ? `
  <tr><td style="padding:14px 34px 4px">
    <div style="${bH2}">The self-paced course</div>
    <p style="${bP}">It opens soon: all four parts, with every kit and template. You will get one email from me when it does, and nothing else in between.</p>
  </td></tr>` : "";
    const bRoom = wantsRoom ? `
  <tr><td style="padding:14px 34px 4px">
    <div style="${bH2}">A workshop for your school or team</div>
    <p style="${bP}">Reply with who it is for and a rough date, or grab 15 minutes at <a href="https://cal.com/aneil-razvi" style="color:#00838F">cal.com/aneil-razvi</a>. Colleges and student groups are free this fall.</p>
  </td></tr>` : "";
    const bPaper = wantsPaper ? `
  <tr><td style="padding:14px 34px 4px">
    <div style="${bH2}">Sketch to Ship, in person</div>
    <p style="${bP}">One hands-on Saturday morning in the Dallas-Fort Worth area. The date and the room are being set now, and you will hear before anyone else, with the address. The first two rooms are $99, and that counts in full toward the Build cohort or the self-paced course if you keep going. Any question before then, just reply to this email.</p>
  </td></tr>` : "";
    const bOnline = wantsOnline ? `
  <tr><td style="padding:14px 34px 4px">
    <div style="${bH2}">The parts you picked, online</div>
    <p style="${bP}">The online modules and the launch workshop open soon. You will get one email from me when the parts you picked open, and nothing else in between.</p>
  </td></tr>` : "";
    const bHome = wantsHome ? `
  <tr><td style="padding:14px 34px 4px">
    <div style="${bH2}">Sketch to Ship at home</div>
    <p style="${bP}">The same five steps with a print kit and short videos. You will get one email from me when it opens, and nothing else in between.</p>
  </td></tr>` : "";
    const bBuild = wantsBuild ? `
  <tr><td style="padding:14px 34px 4px">
    <div style="${bH2}">The Build cohort</div>
    <p style="${bP}">Part 3 of the path, Build with AI, live on video on Saturday mornings, right after the first Sketch to Ship. $897 founding price, or two payments of $459, with a full refund until session 2. You will get the dates first.</p>
  </td></tr>` : "";
    const bTitle = (bScope && !wantsCohort && !wantsSelf && !wantsRoom && !wantsPaper && !wantsHome && !wantsBuild && !wantsOnline) ? "Your paper scope" : "You are on the list";

    const toVisitorBuild = `
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Serif+Display&amp;family=JetBrains+Mono:wght@500;600&amp;display=swap">
<div style="background:#F4F6F8;padding:28px 12px">
<table role="presentation" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;width:100%;background:#FFFFFF;border-radius:6px;border-collapse:separate;overflow:hidden">
  <tr><td style="background:#FFFFFF;padding:22px 34px 16px;border-bottom:2px solid #00BCD4"><table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse"><tr><td valign="middle"><a href="https://aneilrazvi.com" style="text-decoration:none"><img src="https://aneilrazvi.com/assets/email/aneil-razvi-wordmark.png" width="188" height="28" alt="Aneil Razvi" style="display:block;border:0;width:188px;height:28px;font:400 18px 'DM Serif Display',Georgia,serif;color:#0F1923"></a></td><td valign="middle" align="right" style="font:500 10px/1 'JetBrains Mono',Menlo,Consolas,monospace;letter-spacing:.16em;text-transform:uppercase;color:#00838F;white-space:nowrap">aneilrazvi.com</td></tr></table></td></tr>
  <tr><td style="padding:30px 34px 8px">
    <div style="font:500 11px/1 'JetBrains Mono',Menlo,Consolas,monospace;letter-spacing:.14em;text-transform:uppercase;color:#00838F">AI, Built On Paper</div>
    <h1 style="margin:12px 0 6px;font:400 27px/1.25 'DM Serif Display',Georgia,'Times New Roman',serif;color:#0F1923">${bTitle}</h1>
    <p style="${bP}">Thanks for your interest in the course. Here is what happens next.</p>
  </td></tr>
  ${bScopeHtml}${bPaper}${bHome}${bBuild}${bOnline}${bCohort}${bSelf}${bRoom}${bIdeaMap}
  <tr><td style="padding:18px 34px 6px">
    <p style="${bP}">If you would rather talk it through first, 15 minutes is at
      <a href="https://cal.com/aneil-razvi" style="color:#00838F">cal.com/aneil-razvi</a>. Replying to this email works too.</p>
  </td></tr>
  <tr><td style="padding:16px 34px 30px">
    ${SIG_HTML}
  </td></tr>
</table>
</div>`;
    const bSubject = bTitle === "Your paper scope" ? "Your paper scope" : (bScope ? "Your paper scope, and you are on the list" : "You are on the list for the course");

    const aWho = { me: "Just them", team: "Their team or club", customers: "Their customers", community: "A community or group" };
    const aMust = { signin: "people sign in", payments: "takes payments", photos: "photos or files", maps: "maps or location", messages: "messages or reminders", ai: "an AI helper inside" };
    const aSize = { small: "Small", medium: "Medium", big: "Big" };
    const aExp = { never: "Never", chat: "Has used ChatGPT or Claude", built: "Has built something" };
    const aNote = wantsPaper
      ? `<b style="color:#0F1923">Wants a Sketch to Ship seat.</b> Add them to the first-pick list. Send the date and address as soon as the room is set.`
      : wantsBuild
      ? `<b style="color:#0F1923">Wants the Build cohort.</b> They get the dates first. If they have not done Sketch to Ship, point them to it.`
      : wantsHome
      ? `<b style="color:#0F1923">Waiting for Sketch to Ship at home.</b> One email when the print kit opens. Nothing to do now.`
      : wantsCohort
      ? `<b style="color:#0F1923">Wants a founding seat (old page).</b> The founding cohort is now the Build cohort. Point them to Sketch to Ship first, and send the Build cohort dates when they are set.`
      : wantsSelf
      ? `<b style="color:#0F1923">Waiting for the self-paced course.</b> They get one email when it opens. Nothing to do now.`
      : wantsRoom
      ? `<b style="color:#0F1923">Asked about an in-person workshop.</b> Reply within a day and ask who it is for and when.`
      : `<b style="color:#0F1923">Scoped an idea and left an email.</b> Their scope and the idea map prompt are already in their inbox. If you reply, keep it to one useful line about their idea and ask what has stopped them so far. No pitch.`;
    const toAneilBuild = `<div style="background:#F4F6F8;padding:24px 12px">
<table role="presentation" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;width:100%;background:#FFFFFF;border-radius:6px;border-collapse:separate;overflow:hidden">
  <tr><td style="background:#FFFFFF;padding:22px 34px 16px;border-bottom:2px solid #00BCD4"><table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse"><tr><td valign="middle"><a href="https://aneilrazvi.com" style="text-decoration:none"><img src="https://aneilrazvi.com/assets/email/aneil-razvi-wordmark.png" width="188" height="28" alt="Aneil Razvi" style="display:block;border:0;width:188px;height:28px;font:400 18px 'DM Serif Display',Georgia,serif;color:#0F1923"></a></td><td valign="middle" align="right" style="font:500 10px/1 'JetBrains Mono',Menlo,Consolas,monospace;letter-spacing:.16em;text-transform:uppercase;color:#00838F;white-space:nowrap">aneilrazvi.com</td></tr></table></td></tr>
  <tr><td style="padding:26px 30px 6px">
    <div style="font:500 11px/1 'JetBrains Mono',Menlo,Consolas,monospace;letter-spacing:.14em;text-transform:uppercase;color:#00838F">Course waiting list</div>
    <h1 style="margin:11px 0 0;font:400 25px/1.3 'DM Serif Display',Georgia,'Times New Roman',serif;color:#0F1923">
      <a href="mailto:${b.email}" style="color:#0F1923;text-decoration:none">${b.email}</a>
    </h1>
    <div style="margin:6px 0 0;font:400 14px/1.5 Helvetica,Arial,sans-serif;color:#6B7280">${b.name ? b.name : "No name given"}</div>
  </td></tr>

  <tr><td style="padding:20px 30px 0">
    <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;font:400 14px/1.5 Helvetica,Arial,sans-serif">
      <tr><td style="padding:7px 0;border-bottom:1px solid #E2E8EC;color:#6B7280;width:38%">Interested in</td><td style="padding:7px 0;border-bottom:1px solid #E2E8EC;color:#0F1923;font-weight:700">${bInt.length ? escH(bInt.map(k => ({ "scope": "Scoped an idea", "founding-cohort": "Founding cohort", "paper-day": "Sketch to Ship (in person)", "paper-day-home": "Sketch to Ship at home", "build-cohort": "Build cohort", "self-paced": "Self-paced (whole path online)", "in-person": "In-person workshop", "m2-live": "Part 2 live (Sketch to Ship)", "m2-home": "Part 2 at home", "m2-online": "Part 2 online", "m3-live": "Part 3 live (Build cohort)", "m3-online": "Part 3 online", "m4-online": "Part 4 online", "m4-workshop": "Part 4 launch workshop" })[k] || k).join(", ")) : "not stated"}</td></tr>
      ${bScope ? `<tr><td style="padding:7px 0;border-bottom:1px solid #E2E8EC;color:#6B7280;width:38%">Their idea</td><td style="padding:7px 0;border-bottom:1px solid #E2E8EC;color:#0F1923">${escH(bScope.idea || "")}</td></tr>
      <tr><td style="padding:7px 0;border-bottom:1px solid #E2E8EC;color:#6B7280;width:38%">Done when someone can</td><td style="padding:7px 0;border-bottom:1px solid #E2E8EC;color:#0F1923">${escH(bScope.done || "not written")}</td></tr>
      <tr><td style="padding:7px 0;border-bottom:1px solid #E2E8EC;color:#6B7280;width:38%">Who it's for</td><td style="padding:7px 0;border-bottom:1px solid #E2E8EC;color:#0F1923">${escH(aWho[bScope.who] || bScope.who || "not picked")}</td></tr>
      <tr><td style="padding:7px 0;border-bottom:1px solid #E2E8EC;color:#6B7280;width:38%">What they use today</td><td style="padding:7px 0;border-bottom:1px solid #E2E8EC;color:#0F1923">${escH(bScope.today || "not picked")}</td></tr>
      <tr><td style="padding:7px 0;border-bottom:1px solid #E2E8EC;color:#6B7280;width:38%">Must have</td><td style="padding:7px 0;border-bottom:1px solid #E2E8EC;color:#0F1923">${escH((bScope.must || []).map(k => aMust[k] || k).join(", ") || "nothing picked")}</td></tr>
      <tr><td style="padding:7px 0;border-bottom:1px solid #E2E8EC;color:#6B7280;width:38%">How big</td><td style="padding:7px 0;border-bottom:1px solid #E2E8EC;color:#0F1923">${escH(aSize[bScope.size] || bScope.size || "")}</td></tr>
      <tr><td style="padding:7px 0;border-bottom:1px solid #E2E8EC;color:#6B7280;width:38%">Built anything before</td><td style="padding:7px 0;border-bottom:1px solid #E2E8EC;color:#0F1923">${escH(aExp[bScope.experience] || "not picked")}</td></tr>` : ""}
      <tr><td style="padding:7px 0;border-bottom:1px solid #E2E8EC;color:#6B7280;width:38%">Texts</td><td style="padding:7px 0;border-bottom:1px solid #E2E8EC;color:#0F1923">${texts ? escH(tel) + " &middot; agreed to reminder texts" : "No number given"}</td></tr>
      <tr><td style="padding:7px 0;border-bottom:1px solid #E2E8EC;color:#6B7280;width:38%">Came in via</td><td style="padding:7px 0;border-bottom:1px solid #E2E8EC;color:#0F1923">${b.utm_source || "direct"}${b.utm_medium ? " / " + b.utm_medium : ""}${b.utm_campaign ? " / " + b.utm_campaign : ""}</td></tr>
      <tr><td style="padding:7px 0;border-bottom:1px solid #E2E8EC;color:#6B7280">Landed on</td><td style="padding:7px 0;border-bottom:1px solid #E2E8EC;color:#0F1923">${b.landing_path || "unknown"}</td></tr>
      <tr><td style="padding:7px 0;border-bottom:1px solid #E2E8EC;color:#6B7280">Referrer</td><td style="padding:7px 0;border-bottom:1px solid #E2E8EC;color:#0F1923">${b.referrer || "none"}</td></tr>
    </table>
  </td></tr>

  <tr><td style="padding:20px 30px 0">
    <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;background:#F4F6F8;border-radius:6px;border:1px dashed #CBD5DB;border-collapse:separate">
      <tr><td style="padding:14px 18px;font:400 13.5px/1.6 Helvetica,Arial,sans-serif;color:#3B4651">
        ${aNote}
      </td></tr>
    </table>
  </td></tr>

  <tr><td style="padding:18px 30px 26px">
    <div style="font:400 12px/1.5 Helvetica,Arial,sans-serif;color:#9AA5AD">Session ${b.session_id || "unknown"}</div>
  </td></tr>
</table>
</div>`;

    // ---- /build/one-source-of-truth and /build/summit-vip : the free starter kit. ----
    // The page shows the download at once; this email is the copy they can open anywhere.
    const isKit = (b.source === "kit");
    const kAns = (b.answers && typeof b.answers === "object") ? b.answers : {};
    const kVip = kAns.vip === true;
    const KIT_URL = "https://aneilrazvi.com/assets/kits/one-source-of-truth-level-one.zip";
    const kNext = kVip
      ? `<p style="${bP}"><b style="color:#0F1923">Your VIP next step:</b> when your four documents are done, book the Level Two Setup Session at the VIP price of $47 (regular $190). Ten spots, bookable through 31 January.</p>
    <a href="https://cal.com/aneil-razvi/level-two-vip" style="${bBtn}">Book Level Two, $47</a>`
      : `<p style="${bP}"><b style="color:#0F1923">Want help setting it up?</b> The 1:1 AI Setup Session is 45 minutes on a video call. We put your four documents into a ChatGPT or Claude Project or a Gemini Gem, and you leave with a three-step plan. $190.</p>
    <a href="https://cal.com/aneil-razvi/setup-session" style="${bBtn}">Book the setup session</a>`;
    const toVisitorKit = `
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Serif+Display&amp;family=JetBrains+Mono:wght@500;600&amp;display=swap">
<div style="background:#F4F6F8;padding:28px 12px">
<table role="presentation" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;width:100%;background:#FFFFFF;border-radius:6px;border-collapse:separate;overflow:hidden">
  <tr><td style="background:#FFFFFF;padding:22px 34px 16px;border-bottom:2px solid #F2B632"><table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse"><tr><td valign="middle"><a href="https://aneilrazvi.com" style="text-decoration:none"><img src="https://aneilrazvi.com/assets/email/aneil-razvi-wordmark.png" width="188" height="28" alt="Aneil Razvi" style="display:block;border:0;width:188px;height:28px;font:400 18px 'DM Serif Display',Georgia,serif;color:#0F1923"></a></td><td valign="middle" align="right" style="font:500 10px/1 'JetBrains Mono',Menlo,Consolas,monospace;letter-spacing:.16em;text-transform:uppercase;color:#00838F;white-space:nowrap">aneilrazvi.com</td></tr></table></td></tr>
  <tr><td style="padding:30px 34px 8px">
    <div style="font:500 11px/1 'JetBrains Mono',Menlo,Consolas,monospace;letter-spacing:.14em;text-transform:uppercase;color:#00838F">One Source of Truth &middot; Level One</div>
    <h1 style="margin:12px 0 6px;font:400 27px/1.25 'DM Serif Display',Georgia,'Times New Roman',serif;color:#0F1923">${b.name ? "Here's your kit, " + escH(clipS(b.name, 40)) + "." : "Here's your kit."}</h1>
    <p style="${bP}">One prompt. Your AI interviews you, one question at a time, and writes four short documents every chat reads first: Vision, Decisions, Rules and Validation.</p>
    <a href="${KIT_URL}" style="${bBtn}">Download the kit</a>
  </td></tr>
  <tr><td style="padding:18px 34px 4px">
    <div style="${bH2}">How to use it</div>
    <p style="${bP}"><b>1.</b> Open "1 - Read me first".</p>
    <p style="${bP}"><b>2.</b> In "2 - Copy this prompt", fill in the one line about your business, then paste it into ChatGPT, Claude or Gemini.</p>
    <p style="${bP}"><b>3.</b> Answer out loud, one question at a time. Type "approved" when a document is right, and it moves to the next one.</p>
  </td></tr>
  <tr><td style="padding:14px 34px 4px">
    ${kNext}
  </td></tr>
  <tr><td style="padding:18px 34px 6px">
    <p style="${bP}">This is Part 1 of a four-part path: Vision, Sketch &amp; test, Build with AI, and Launch. <a href="https://aneilrazvi.com/build.html" style="color:#00838F">See the path</a>. Questions? Just reply to this email.</p>
  </td></tr>
  <tr><td style="padding:16px 34px 30px">
    ${SIG_HTML}
  </td></tr>
</table>
</div>`;
    const textVisitorKit = [
      b.name ? `Here's your kit, ${clipS(b.name, 40)}.` : "Here's your kit.",
      "",
      "Download the One Source of Truth starter kit: " + KIT_URL,
      "",
      "1. Open \"1 - Read me first\".",
      "2. In \"2 - Copy this prompt\", fill in the one line about your business, then paste it into ChatGPT, Claude or Gemini.",
      "3. Answer out loud, one question at a time. Type \"approved\" when a document is right.",
      "",
      kVip ? "VIP next step: Level Two Setup Session, $47 (regular $190), ten spots through 31 January: https://cal.com/aneil-razvi/level-two-vip"
           : "Want help setting it up? 1:1 AI Setup Session, 45 minutes, $190: https://cal.com/aneil-razvi/setup-session",
      "",
      "The whole path: https://aneilrazvi.com/build.html",
      "",
      ...SIG_TEXT
    ].join("\n");
    const toAneilKit = `<div style="background:#F4F6F8;padding:24px 12px">
<table role="presentation" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;width:100%;background:#FFFFFF;border-radius:6px;border-collapse:separate;overflow:hidden">
  <tr><td style="padding:26px 30px 6px">
    <div style="font:500 11px/1 'JetBrains Mono',Menlo,Consolas,monospace;letter-spacing:.14em;text-transform:uppercase;color:#00838F">${kVip ? "Kit download (summit VIP)" : "Kit download"}</div>
    <h1 style="margin:11px 0 0;font:400 25px/1.3 'DM Serif Display',Georgia,'Times New Roman',serif;color:#0F1923"><a href="mailto:${escH(b.email)}" style="color:#0F1923;text-decoration:none">${escH(b.email)}</a></h1>
    <div style="margin:6px 0 0;font:400 14px/1.5 Helvetica,Arial,sans-serif;color:#6B7280">${b.name ? escH(clipS(b.name, 80)) : "No name given"}</div>
  </td></tr>
  <tr><td style="padding:16px 30px 0">
    <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;font:400 14px/1.5 Helvetica,Arial,sans-serif">
      <tr><td style="padding:7px 0;border-bottom:1px solid #E2E8EC;color:#6B7280;width:38%">Came in via</td><td style="padding:7px 0;border-bottom:1px solid #E2E8EC;color:#0F1923">${escH(b.utm_source || "direct")}${b.utm_medium ? " / " + escH(b.utm_medium) : ""}${b.utm_campaign ? " / " + escH(b.utm_campaign) : ""}</td></tr>
      <tr><td style="padding:7px 0;border-bottom:1px solid #E2E8EC;color:#6B7280">Landed on</td><td style="padding:7px 0;border-bottom:1px solid #E2E8EC;color:#0F1923">${escH(b.landing_path || "unknown")}</td></tr>
      <tr><td style="padding:7px 0;border-bottom:1px solid #E2E8EC;color:#6B7280">Referrer</td><td style="padding:7px 0;border-bottom:1px solid #E2E8EC;color:#0F1923">${escH(b.referrer || "none")}</td></tr>
    </table>
  </td></tr>
  <tr><td style="padding:16px 30px 26px">
    <div style="font:400 13.5px/1.6 Helvetica,Arial,sans-serif;color:#3B4651">They have the kit and the ${kVip ? "$47 Level Two" : "$190 setup session"} link. Nothing to do unless they reply or book.</div>
    <div style="margin-top:10px;font:400 12px/1.5 Helvetica,Arial,sans-serif;color:#9AA5AD">Session ${escH(b.session_id || "unknown")}</div>
  </td></tr>
</table>
</div>`;

    // ---- /websites/start : "Tell me about your site" (Dec 2026). ----
    // The visitor gets a short receipt; hi@ gets every answer so the reply can be specific.
    const isWebsites = (b.source === "websites");
    const wA = (b.answers && typeof b.answers === "object") ? b.answers : {};
    const wUpd = { me: "Me", team: "Someone on my team", "not-sure": "Not sure yet" }[wA.updater] || "Not answered";
    const wFirst = escH(clipS((b.name || "").split(" ")[0], 60)) || "there";
    const toVisitorWebsites = `<div style="background:#F3EFE6;padding:28px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#ffffff;border:2px solid #0F766E;border-radius:6px">
  <tr><td style="padding:28px 30px 8px">
    <div style="font:600 12px/1.2 Helvetica,Arial,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#0F766E">Websites you own</div>
    <h1 style="margin:10px 0 0;font:400 26px/1.25 'DM Serif Display',Georgia,'Times New Roman',serif;color:#0E1416">Thanks, ${wFirst}. It came through.</h1>
  </td></tr>
  <tr><td style="padding:10px 30px 4px;font:400 15px/1.65 Helvetica,Arial,sans-serif;color:#3B4651">
    <p style="margin:0 0 12px">I read every one of these myself. I'll reply from this address to set up a 30-minute call about ${b.company ? escH(clipS(b.company, 120)) : "your site"}.</p>
    <p style="margin:0 0 12px">If you'd rather pick a time now, here's my calendar: <a href="https://cal.com/aneil-razvi/talk" style="color:#0F766E">cal.com/aneil-razvi/talk</a>.</p>
    <p style="margin:0">Aneil Razvi<br><a href="https://aneilrazvi.com/websites/" style="color:#0F766E;text-decoration:none">aneilrazvi.com/websites</a></p>
  </td></tr>
  <tr><td style="padding:18px 30px 24px;font:400 12px/1.5 Helvetica,Arial,sans-serif;color:#9AA5AD">You're getting this because you sent the form at aneilrazvi.com/websites/start. One email, no list.</td></tr>
</table></div>`;
    const textVisitorWebsites = `Thanks, ${clipS((b.name || "").split(" ")[0], 60) || "there"}. It came through.\n\nI read every one of these myself. I'll reply from this address to set up a 30-minute call.\n\nIf you'd rather pick a time now: https://cal.com/aneil-razvi/talk\n\nAneil Razvi\nhttps://aneilrazvi.com/websites/`;
    const wRow = (k, v) => `<tr><td style="padding:7px 0;border-bottom:1px solid #E2E8EC;color:#6B7280;width:38%;vertical-align:top">${k}</td><td style="padding:7px 0;border-bottom:1px solid #E2E8EC;color:#0F1923">${v}</td></tr>`;
    const toAneilWebsites = `<div style="background:#F3EFE6;padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:#ffffff;border:2px solid #0F766E;border-radius:6px">
  <tr><td style="padding:24px 28px 6px">
    <div style="font:600 12px/1.2 Helvetica,Arial,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#0F766E">Website lead</div>
    <h1 style="margin:8px 0 0;font:400 24px/1.3 'DM Serif Display',Georgia,'Times New Roman',serif;color:#0E1416">${escH(clipS(b.company || b.name || b.email, 140))}</h1>
  </td></tr>
  <tr><td style="padding:10px 28px 22px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font:400 14px/1.5 Helvetica,Arial,sans-serif">
    ${wRow("Name", escH(clipS(b.name, 120)))}
    ${wRow("Email", `<a href="mailto:${escH(b.email)}" style="color:#0F766E">${escH(b.email)}</a>`)}
    ${wRow("Business", escH(clipS(b.company, 160)) || "Not given")}
    ${wRow("Current site", escH(clipS(wA.current_site, 200)) || "None given")}
    ${wRow("What the site should do", escH(clipS(wA.goal, 2000)).replace(/\n/g, "<br>") || "Not given")}
    ${wRow("Who keeps it updated", escH(wUpd))}
    ${wRow("Came in via", escH(b.utm_source || "direct") + (b.utm_campaign ? " / " + escH(b.utm_campaign) : ""))}
  </table>
  <div style="margin-top:14px;font:400 12px/1.5 Helvetica,Arial,sans-serif;color:#9AA5AD">Session ${escH(b.session_id || "unknown")}. Reply to them from hi@ within a business day.</div>
  </td></tr>
</table></div>`;

    // Resolves true only when Resend accepted the message. A rejection (bad sender,
    // bad address, rate limit) comes back as a normal HTTP response, not a thrown
    // error, so it has to be checked or it disappears without a trace.
    const send = (to, subject, html, text) => fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Authorization": `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify(Object.assign({ from, to: [to], subject, html }, text ? { text } : {}))
    }).then(async r => {
      if (!r.ok) {
        console.error("resend rejected", r.status, subject, await r.text().catch(() => ""));
        return false;
      }
      return true;
    }).catch(e => { console.error("resend failed", e); return false; });

    try {
      const pair = isWebsites
        ? [ send(b.email, "Got it: your website note", toVisitorWebsites, textVisitorWebsites),
            send(t, `Website lead: ${clipS(b.company || b.name || b.email, 120)}`, toAneilWebsites) ]
        : isKit
        ? [ send(b.email, "Your One Source of Truth starter kit", toVisitorKit, textVisitorKit),
            send(t, `Kit download: ${b.email}${kVip ? " (summit VIP)" : ""}`, toAneilKit) ]
        : isBuild
        ? [ send(b.email, bSubject, toVisitorBuild),
            send(t, `Build list: ${b.email}${bInt.length ? " (" + bInt.join(", ") + ")" : ""}`, toAneilBuild) ]
        : isReadiness
        ? [ send(b.email, `Your AI readiness read: ${clipS(occ, 150)}`, toVisitorReadiness, textVisitorReadiness),
            send(t, `Readiness lookup: ${b.email} (${clipS(occ, 150)})`, toAneilReadiness) ]
        : [ send(b.email, `Your design maturity read: ${b.capability_label} / ${b.ai_label}`, toVisitor),
            send(t, `New lead: ${b.company || b.email} (${b.quadrant})`, toAneil) ];
      const sent = await Promise.all(pair);
      mailed = sent[0] === true;            // [0] is always the visitor's copy
      if (mailed) {
        await fetch(`${SB}/rest/v1/leads?session_id=eq.${encodeURIComponent(b.session_id)}`, {
          method: "PATCH", headers: { ...H, "Prefer": "return=minimal" },
          body: JSON.stringify({ report_sent_at: new Date().toISOString() })
        });
      }
    } catch (e) { mailed = false; console.error("notify block threw", e); }
  } else if (b.gated && b.email) {
    mailed = false;
    console.error("gated lead with no RESEND_API_KEY set; nothing was emailed");
  }

  // mailed: true (visitor's email accepted), false (tried and failed), null (no email asked for).
  // The pages use it so they never say "on its way" about a message that was not sent.
  return res.status(200).json({ ok: true, mailed });
}
