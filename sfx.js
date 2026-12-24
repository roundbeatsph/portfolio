// Soft air sounds, made in the browser (no sound files). Nothing plays before the first tap or key. The speaker button turns them off and is remembered.
(() => {
  const KEY = "dr.sound", $ = (s, r = document) => r.querySelector(s); let on = true, ac = null, out = null, noise = null, last = 0;
  try { on = localStorage.getItem(KEY) !== "off"; } catch { /* private window */ }
  const wake = () => {
    if (!on) return null;
    if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ac = new A(); out = ac.createGain(); out.gain.value = 0.55; out.connect(ac.destination); noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    if (ac.state === "suspended") ac.resume(); return ac;
  };
  // a hiss of air that moves from one pitch to another, and from one side to the other
  const air = (f0, f1, dur, loud, peak = 0.35, side = 0, wait = 0) => {
    const t = ac.currentTime + 0.005 + wait, n = ac.createBufferSource(), hi = ac.createBiquadFilter(), band = ac.createBiquadFilter(), v = ac.createGain();
    n.buffer = noise; n.loop = true; hi.type = "highpass"; hi.frequency.value = 380; band.type = "bandpass"; band.Q.value = 0.65;
    band.frequency.setValueAtTime(f0, t); band.frequency.exponentialRampToValueAtTime(f1, t + dur);
    v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(loud, t + dur * peak); v.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    n.connect(hi).connect(band).connect(v); let end = v;
    if (side && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.setValueAtTime(-side * 0.7, t); p.pan.linearRampToValueAtTime(side * 0.7, t + dur); end = v.connect(p); }
    end.connect(out); n.start(t, Math.random() * 0.5); n.stop(t + dur + 0.03);
  };
  const note = (f, wait, dur, loud) => { const t = ac.currentTime + wait, o = ac.createOscillator(), v = ac.createGain(); o.type = "sine"; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.12, t + dur); v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(loud, t + 0.015); v.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(v).connect(out); o.start(t); o.stop(t + dur + 0.02); };
  const S = {
    tap: () => air(3400, 6200, 0.13, 0.16, 0.2), go: () => { air(700, 5200, 0.42, 0.3, 0.45); air(5200, 9000, 0.3, 0.08, 0.3, 0, 0.1); },
    back: () => air(5200, 700, 0.4, 0.28, 0.3), swipe: (d) => air(900, 4200, 0.44, 0.3, 0.4, d || 1), step: () => air(500, 2300, 0.75, 0.16, 0.45),
    hello: () => { air(1200, 7000, 0.35, 0.16, 0.3); note(620, 0.12, 0.12, 0.09); note(930, 0.25, 0.17, 0.09); },
  };
  const play = (n, a, gap = 90) => { const t = performance.now(); if (t - last < gap || !wake()) return; last = t; try { S[n](a); } catch { /* sound is only an extra */ } };
  window.drSound = play;

  // the speaker button
  const b = document.createElement("button"); b.type = "button"; b.id = "snd";
  const draw = () => { b.setAttribute("aria-pressed", String(on)); b.setAttribute("aria-label", on ? "Sound is on. Press to turn it off." : "Sound is off. Press to turn it on."); b.title = on ? "Sound on" : "Sound off"; b.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.500h3.500L12 5.500v13L7.500 14.500H4z"/><path d="' + (on ? "M15.500 9a4.200 4.200 0 0 1 0 6M18.200 6.500a8 8 0 0 1 0 11" : "M16 9.500l5 5M21 9.500l-5 5") + '"/></svg>'; };
  b.onclick = (e) => { e.stopPropagation(); on = !on; try { localStorage.setItem(KEY, on ? "on" : "off"); } catch { /* not kept */ } draw(); if (on) { last = 0; play("go"); } else if (ac) ac.suspend(); };
  draw(); document.body.append(b);

  // what makes a sound
  let ready = false, down = 0; const first = () => { ready = true; wake(); }; for (const n of ["pointerup", "keydown", "click"]) addEventListener(n, first, { once: true, capture: true });
  addEventListener("pointerdown", (e) => { down = e.clientX; }, true);
  document.addEventListener("click", (e) => {
    const x = e.target.closest("a,button"); if (!x || x === b) return; const h = x.getAttribute("href") || "";
    if (x.closest(".m-dots,.m-balls")) return; // these change a picture, which has its own sound
    const page = x.tagName === "A" && /\.html(#|$)/.test(h) && !/^https?:/.test(h);
    play(page ? (/index\.html/.test(h) ? "back" : "go") : h.startsWith("#") ? "swipe" : "tap", 1);
    // let the hiss start before the next page takes over
    if (page && on && ac && !e.defaultPrevented && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0 && !x.target) { e.preventDefault(); setTimeout(() => { location.href = x.href; }, 170); }
  });
  addEventListener("DOMContentLoaded", () => {
    const watch = (el, attr, fn) => { let was = el.getAttribute(attr), t0 = performance.now(); new MutationObserver(() => { const v = el.getAttribute(attr); if (v === was) return; was = v; if (ready && performance.now() - t0 > 400) fn(); }).observe(el, { attributes: true, attributeFilter: [attr] }); };
    for (const s of document.querySelectorAll('[data-m="swipe"]')) { const g = s.querySelector(".ghost"); if (g) new MutationObserver(() => ready && play("swipe", Math.sign(down - innerWidth / 2) || 1)).observe(g, { childList: true, characterData: true, subtree: true }); }
    for (const s of document.querySelectorAll('[data-m="place"] .m-balls button')) watch(s, "aria-pressed", () => s.getAttribute("aria-pressed") === "true" && play("go"));
    // a quiet breath of air as each chapter of the story arrives
    const rows = document.querySelectorAll('[data-m="story"] li'); if (rows.length && "IntersectionObserver" in window) { const o = new IntersectionObserver((E) => { for (const e of E) if (e.isIntersecting && ready && ac && ac.state === "running") play("step", 0, 700); }, { rootMargin: "-48% 0px -48% 0px" }); rows.forEach((r) => o.observe(r)); }
  });
})();
