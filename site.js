(() => {
  const $ = (i) => document.getElementById(i), still = matchMedia("(prefers-reduced-motion: reduce)");
  // the ID badge swings like a real one and turns over
  const swing = $("swing"), id = $("id"); let a = 15, v = 0, turn = 0, aim = 0, drag = null, f = 0, moved = 0;
  const go = () => { if (!f) f = requestAnimationFrame(tick); };
  const tick = () => { f = 0; if (!drag) { v = (v - a * 0.011) * 0.972; a += v; turn += (aim - turn) * 0.11; } swing.style.transform = "rotateZ(" + a + "deg)"; id.style.transform = "rotateY(" + (turn + v * 6) + "deg)"; if (drag || Math.abs(v) > 0.01 || Math.abs(a) > 0.04 || Math.abs(aim - turn) > 0.1) go(); };
  if (still.matches) a = 0; else go();
  id.addEventListener("click", (e) => { if (moved > 6 && e.detail) return; aim = aim ? 0 : 180; id.setAttribute("aria-pressed", String(!!aim)); if (still.matches) turn = aim; go(); });
  swing.addEventListener("pointerdown", (e) => { moved = 0; if (!still.matches) drag = { x: e.clientX, a }; });
  addEventListener("pointermove", (e) => { if (!drag) return; const d = e.clientX - drag.x; moved = Math.max(moved, Math.abs(d)); a = Math.max(-32, Math.min(32, drag.a - d * 0.16)); go(); });
  for (const n of ["pointerup", "pointercancel"]) addEventListener(n, () => { if (drag) { drag = null; go(); } });
  // questions: the answer whose words fit best, only from approved facts
  const A = [[["who", "dennis", "about", "background", "yourself", "experience"], "Dennis is a self-taught digital creator and web developer in Toronto. He studied Advertising and Public Relations and worked more than ten years in customer service."],
    [["do", "service", "services", "offer", "help", "hire", "skills", "skill"], "He does three things in one hire: Meta ads and growth marketing, AI video and music, and websites."],
    [["fair", "appliance", "repair", "website", "websites", "site", "web"], "FAIR is his family’s appliance repair business. He runs its website, keeps the booking calendar working and makes its video ads."],
    [["music", "song", "songs", "moodtomusik", "opm", "sing"], "MoodtoMusik is his original Filipino music. He writes and produces the songs and builds the launch pages and lyric videos."],
    [["roundbeats", "fliptop", "channel", "youtube", "views", "rap", "beats"], "RoundBeats PH is his FlipTop and Filipino hip-hop channel. It passed 19,000 organic views and 514 subscribers in its first three weeks."],
    [["ads", "ad", "meta", "facebook", "marketing", "campaign"], "He sets up Meta ad campaigns, tests the creative, connects the Pixel and reads the results."],
    [["video", "videos", "editor", "studio", "edit", "ai", "reel", "reels"], "He directs AI video tools and edits the result into reels and ads. The two FAIR ads on this page were made that way. He also built MoodtoMusik Studio, a video editor that runs in the browser."],
    [["eq", "tool", "tools", "free", "app"], "EQ Studio is a free tool he built. Drop in a song, compare EQs and download the version you like. The link is in the work section."],
    [["price", "prices", "cost", "rate", "rates", "quote", "budget", "much"], "Prices depend on the project. Write what you need in the contact card below and he will answer by email."],
    [["contact", "email", "call", "phone", "reach", "message", "number"], "Email dentvph@gmail.com or call (416) 771-4996."],
    [["concept", "concepts", "footloop", "slow", "boat", "rinsewell", "shoe", "shoes", "real"], "Footloop, Slow Boat and Rinsewell are concept sites. The businesses are made up to show what a page can do."]];
  const log = $("log"), say = (t, me) => { const p = document.createElement("p"); if (me) p.className = "me2"; p.textContent = t; log.append(p); log.scrollTop = log.scrollHeight; };
  const ask = (q) => { say(q, true); const w = q.toLowerCase().match(/[a-z0-9]+/g) || []; let best = null, n = 0; for (const [k, t] of A) { const s = w.filter((x) => k.includes(x)).length; if (s > n) { n = s; best = t; } } say(best || "I don’t have an answer for that here. Email dentvph@gmail.com and Dennis will reply."); };
  for (const q of ["What do you do?", "Tell me about FAIR", "How many views did RoundBeats get?", "How do I contact you?"]) { const b = document.createElement("button"); b.type = "button"; b.textContent = q; b.onclick = () => ask(q); $("chips").append(b); }
  $("askform").addEventListener("submit", (e) => { e.preventDefault(); const i = $("q"), q = i.value.trim(); if (q) { i.value = ""; ask(q); } });
})();
