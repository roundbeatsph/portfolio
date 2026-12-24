/* The photo on the first screen, drawn on a canvas: it builds itself from dots, and the dots come back where you point. The photo itself is not changed. */
(() => {
  const box = document.getElementById("me"), img = box.querySelector("img"), cv = box.querySelector("canvas"), x = cv.getContext("2d"), still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still) return; // the plain photo stays
  const layer = document.createElement("canvas"), lx = layer.getContext("2d"), small = document.createElement("canvas"), sx = small.getContext("2d", { willReadFrequently: true }), dotted = document.createElement("canvas"), dx = dotted.getContext("2d");
  let W = 0, H = 0, D = 1, step = 9, dots = [], t0 = 0, run = false, seen = true, lens = { x: 0, y: 0, r: 0, to: 0 }, want = { x: 0, y: 0 }, built = false;
  const cl = (v) => Math.max(0, Math.min(1, v)), ease = (v) => { v = cl(v); return v * v * (3 - 2 * v); }, INTRO = 2.5;
  const size = () => {
    D = Math.min(1.75, devicePixelRatio || 1); W = box.clientWidth; H = box.clientHeight; if (!W) return;
    for (const c of [cv, layer, dotted]) { c.width = W * D; c.height = H * D; } step = Math.max(6, W / 92);
    const cols = Math.ceil(W / step), rows = Math.ceil(H / (step * 0.866)); small.width = cols; small.height = rows; sx.drawImage(img, 0, 0, cols, rows); const d = sx.getImageData(0, 0, cols, rows).data; dots = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const i = (r * cols + c) * 4, a = d[i + 3] / 255; if (a < 0.35) continue; const L = (0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]) / 255, k = Math.pow(1 - cl(L * 1.25), 0.85); if (k < 0.06) continue; dots.push((c + (r % 2 ? 0.5 : 0) + 0.25) * step, (r + 0.5) * step * 0.866, step * 0.64 * k, Math.random()); }
    dx.setTransform(D, 0, 0, D, 0, 0); dx.clearRect(0, 0, W, H); dx.fillStyle = "#0b0b0b"; dx.beginPath(); for (let i = 0; i < dots.length; i += 4) { dx.moveTo(dots[i] + dots[i + 2], dots[i + 1]); dx.arc(dots[i], dots[i + 1], dots[i + 2], 0, 6.2832); } dx.fill(); wake();
  };
  const draw = (now) => {
    const t = (now - t0) / 1000, sweep = ease((t - 1.05) / 1.35); x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, W, H);
    if (t < INTRO) { x.fillStyle = "#0b0b0b"; x.beginPath(); for (let i = 0; i < dots.length; i += 4) { const px = dots[i], py = dots[i + 1], q = dots[i + 3], k = ease((t - (1 - py / H) * 0.55 - q * 0.25) / 0.55); if (k <= 0) continue; const far = (1 - k) * 90, r = dots[i + 2] * k, X = px + Math.cos(q * 6.283) * far, Y = py + Math.sin(q * 6.283) * far; x.moveTo(X + r, Y); x.arc(X, Y, r, 0, 6.2832); } x.fill(); }
    lx.setTransform(D, 0, 0, D, 0, 0); lx.globalCompositeOperation = "source-over"; lx.clearRect(0, 0, W, H); lx.drawImage(img, 0, 0, W, H);
    if (sweep < 1) { const y = H * (1.12 - sweep * 1.3), g = lx.createLinearGradient(0, y, 0, y + H * 0.16); g.addColorStop(0, "#000"); g.addColorStop(1, "#0000"); lx.globalCompositeOperation = "destination-out"; lx.fillStyle = g; lx.fillRect(0, 0, W, H); }
    lens.x += (want.x - lens.x) * 0.16; lens.y += (want.y - lens.y) * 0.16; lens.r += (lens.to - lens.r) * 0.12;
    if (lens.r > 1) { const spot = (c, inside) => { const g = c.createRadialGradient(lens.x, lens.y, lens.r * 0.72, lens.x, lens.y, lens.r); g.addColorStop(0, "#000"); g.addColorStop(1, "#0000"); c.globalCompositeOperation = inside; c.fillStyle = g; c.fillRect(0, 0, W, H); c.globalCompositeOperation = "source-over"; }; spot(lx, "destination-out"); if (t >= INTRO) { x.drawImage(dotted, 0, 0, W, H); spot(x, "destination-in"); } }
    x.globalCompositeOperation = "source-over"; x.drawImage(layer, 0, 0, W, H); if (t >= INTRO) built = true;
  };
  const tick = (n) => { if (!seen || document.hidden) { run = false; return; } draw(n); if (!built || lens.r > 1 || lens.to) requestAnimationFrame(tick); else run = false; };
  const wake = () => { if (!run && seen) { run = true; requestAnimationFrame(tick); } };
  const at = (e) => { const b = box.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
  img.decode().then(() => {
    t0 = performance.now() + 150; size(); draw(t0); box.classList.add("live"); new ResizeObserver(size).observe(box); new IntersectionObserver((e) => { seen = e[0].isIntersecting; if (seen) wake(); }).observe(box);
    const hero = box.parentElement; hero.addEventListener("pointermove", (e) => { want = at(e); const inside = want.x > -40 && want.x < W + 40 && want.y > -40; if (!lens.to && inside) { lens.x = want.x; lens.y = want.y; } lens.to = inside ? Math.min(W, H) * 0.17 : 0; wake(); });
    for (const n of ["pointerleave", "pointercancel"]) hero.addEventListener(n, () => { lens.to = 0; }); hero.addEventListener("pointerup", (e) => { if (e.pointerType !== "mouse") lens.to = 0; }); document.addEventListener("visibilitychange", () => { if (!document.hidden) wake(); });
  }).catch(() => {});
})();
