// the real photo of each place, behind the moving clouds
(() => {
  const sec = document.querySelector('[data-m="place"]'), T = [...sec.querySelectorAll("template[data-photo]")], B = [...sec.querySelectorAll(".m-balls button")]; if (!T.length || B.length !== T.length) return;
  const box = document.createElement("div"); box.className = "real"; box.setAttribute("aria-hidden", "true");
  T.forEach((t) => { const i = new Image(); i.alt = ""; i.src = t.dataset.photo; i.style.objectPosition = t.dataset.at || "50% 50%"; box.append(i); }); sec.querySelector(".far").after(box);
  const show = () => B.forEach((b, k) => box.children[k].classList.toggle("on", b.getAttribute("aria-pressed") === "true")); show(); const o = new MutationObserver(show); B.forEach((b) => o.observe(b, { attributes: true, attributeFilter: ["aria-pressed"] }));
})();
