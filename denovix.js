// DENOVIX, drawn by his own 3D view: 27 looks (9 across, 3 down) and a wave of 9 pictures. He looks at the pointer.
(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches, figs = [...document.querySelectorAll(".dnx")]; if (!figs.length) return;
  let px = innerWidth / 2, py = innerHeight / 2, moved = 0; const st = figs.map((e) => ({ e, x: 4, y: 1, see: false, w: -1, t: 0 })); let raf = 0, was = 0;
  const cell = (e, c, r) => { e.style.backgroundPosition = c * 12.5 + "% " + r * (100 / 3) + "%"; };
  const tick = (t) => {
    raf = 0; const dt = Math.min(0.1, (t - was) / 1000 || 0.016); was = t; let live = false;
    for (const s of st) { if (!s.see) continue; live = true;
      if (s.w >= 0) { s.w += dt * 12.9; if (s.w >= 27) s.w = -1; else { cell(s.e, Math.floor(s.w) % 9, 3); continue; } }
      const b = s.e.getBoundingClientRect(), idle = t - moved > 6000, gx = idle ? Math.sin(t / 1900) * 0.7 : (px - b.left - b.width / 2) / (innerWidth * 0.42), gy = idle ? Math.sin(t / 2700) * 0.4 : (py - b.top - b.height * 0.4) / (innerHeight * 0.5), k = Math.min(1, dt * 7);
      s.x += (4 + 4 * Math.max(-1, Math.min(1, gx)) - s.x) * k; s.y += (1 + Math.max(-1, Math.min(1, gy)) - s.y) * k; cell(s.e, Math.round(s.x), Math.round(s.y)); }
    if (live) raf = requestAnimationFrame(tick);
  };
  const go = () => { if (!raf && !still) raf = requestAnimationFrame(tick); }, wave = (s) => { if (!still) { s.w = 0; go(); } };
  addEventListener("pointermove", (e) => { px = e.clientX; py = e.clientY; moved = performance.now(); }, { passive: true }); addEventListener("pointerdown", (e) => { px = e.clientX; py = e.clientY; moved = performance.now(); }, { passive: true });
  const img = new Image(); img.onload = () => { document.documentElement.classList.add("dnxOn");
    const o = new IntersectionObserver((E) => { for (const e of E) { const s = st.find((q) => q.e === e.target), n = !s.see && e.isIntersecting; s.see = e.isIntersecting; if (n) { wave(s); go(); } } }); st.forEach((s) => { cell(s.e, 4, 1); o.observe(s.e); }); };
  const load = () => { img.src = "assets/denovix.webp"; }; if (document.readyState === "complete") load(); else addEventListener("load", load);
  const big = document.querySelector("#powered .dnx"), small = document.getElementById("dnxGo"), hero = document.getElementById("top"), sec = document.getElementById("powered");
  document.querySelector("#powered .hey").addEventListener("click", () => { wave(st.find((s) => s.e === big)); window.drSound && window.drSound("hello", 0, 0); });
  // the little one floats along, but never over the first screen, the concept texts, his own part or the contact card
  const hide = new Set([hero]), v = new IntersectionObserver((E) => { for (const e of E) hide[e.isIntersecting ? "add" : "delete"](e.target); small.classList.toggle("on", !hide.size); }); for (const e of [hero, sec, document.getElementById("concepts"), document.getElementById("contact")]) v.observe(e);
})();
