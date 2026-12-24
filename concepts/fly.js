// Slow Boat: one press, swipe or arrow key changes the place. The photo opens like a curtain and the name builds itself. Nothing follows the scrolling.
(() => {
  const go = document.getElementById("go"), S = [...go.querySelectorAll(".pl")], T = [...go.querySelectorAll(".tabs button")]; let at = 0, end = 0;
  S.forEach((s) => { const n = s.querySelector(".nm"); n.setAttribute("role", "text"); n.setAttribute("aria-label", n.textContent); n.replaceChildren(...[...n.textContent].map((c, i) => { const e = document.createElement("i"); e.textContent = c; e.style.setProperty("--i", i); e.setAttribute("aria-hidden", "true"); return e; })); });
  const to = (k, back) => {
    k = (k + S.length) % S.length; if (k === at) return; clearTimeout(end); S.forEach((s, i) => { s.classList.toggle("was", i === at); s.classList.toggle("on", i === k); s.inert = i !== k; }); go.classList.remove("move", "back"); void go.offsetWidth; go.classList.add("move"); go.classList.toggle("back", !!back);
    at = k; T.forEach((b, i) => b.setAttribute("aria-pressed", i === k)); end = setTimeout(() => { go.classList.remove("move", "back"); S.forEach((s) => s.classList.remove("was")); }, 1300);
  };
  S.forEach((s, i) => { s.inert = i !== 0; }); T.forEach((b, i) => { b.onclick = () => to(i, i < at); }); document.getElementById("next").onclick = () => to(at + 1); document.getElementById("prev").onclick = () => to(at - 1, true);
  let x = null, y = 0; go.addEventListener("pointerdown", (e) => { x = e.target.closest("button") ? null : e.clientX; y = e.clientY; }); addEventListener("pointerup", (e) => { if (x === null) return; const d = e.clientX - x; x = null; if (Math.abs(d) > 45 && Math.abs(d) > Math.abs(e.clientY - y) * 1.3) to(at + (d < 0 ? 1 : -1), d > 0); }); addEventListener("pointercancel", () => { x = null; });
  addEventListener("keydown", (e) => { if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && !/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) && !document.querySelector("dialog[open]") && go.getBoundingClientRect().bottom > innerHeight * 0.4) { e.preventDefault(); to(at + (e.key === "ArrowRight" ? 1 : -1), e.key === "ArrowLeft"); } });
  go.classList.add("move"); end = setTimeout(() => go.classList.remove("move"), 1300);
})();
