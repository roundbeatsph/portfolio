// Slow Boat: scroll flies the camera through four real photos. Each photo has a depth map, so near things pass by faster than far ones.
(() => {
  const sec = document.getElementById("fly"), cv = sec.querySelector("canvas"), scenes = [...sec.querySelectorAll(".sc")], rail = [...sec.querySelectorAll(".rail a")], N = scenes.length;
  const gl = !matchMedia("(prefers-reduced-motion: reduce)").matches && cv.getContext("webgl", { antialias: false, alpha: false, powerPreference: "high-performance" }); if (!gl) return;
  // where the camera looks (x, y in the photo), first and last; how far it flies; p = the same on a tall phone screen
  // e = how near the things at the edge of the last view are (0 far, 1 near)
  const CAM = [
    { a: [0.5, 0.56], b: [0.2, 0.76], z: [0, 0.84], e: 0, p: [[0.36, 0.62], [0.17, 0.78]] },
    { a: [0.52, 0.3], b: [0.25, 0.9], z: [0, 0.86], e: 0.7, p: [[0.52, 0.42], [0.25, 0.9]] },
    { a: [0.27, 0.74], b: [0.5, 0.34], z: [0.66, 0.04], e: 0.5, p: [[0.25, 0.72], [0.46, 0.45]] },
    { a: [0.5, 0.42], b: [0.33, 0.6], z: [0, 0.62], e: 0.3, p: [[0.5, 0.5], [0.47, 0.6]] },
  ];
  const VS = "attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}";
  const FS = `precision highp float;varying vec2 v;uniform sampler2D A,Ad,B,Bd;uniform vec4 fa,fb;uniform vec3 ca,cb;uniform vec2 sh,res;uniform float t,mixv,veil,wa,wb,dark;uniform vec3 fog;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+17.;a*=.5;}return s;}
// walk along the ray from near to far until it meets the photo's surface
vec3 look(sampler2D T,sampler2D D,vec4 f,vec3 c,float w){vec2 p=(v-.5)*f.zw,q=f.xy+p,u=q;float hit=0.,prev=1.05;const float K=26.;
for(float i=0.;i<K;i++){float d=1.-i/(K-1.);vec2 g=f.xy+p*(1.-c.z*(.42+.58*d))-sh*(d-.35);float s=texture2D(D,clamp(vec2(g.x,1.-g.y),0.,1.)).r;if(s>=d-.012){float lo=d,hi=prev;for(int k=0;k<5;k++){float m=(lo+hi)*.5;vec2 e=f.xy+p*(1.-c.z*(.42+.58*m))-sh*(m-.35);if(texture2D(D,clamp(vec2(e.x,1.-e.y),0.,1.)).r>=m)lo=m;else hi=m;}u=f.xy+p*(1.-c.z*(.42+.58*lo))-sh*(lo-.35);hit=lo;break;}prev=d;u=g;}
if(w>0.){float y=smoothstep(w,w+.05,1.-u.y);u+=vec2(sin((1.-u.y)*210.-t*1.7+sin(u.x*24.)*2.),cos(u.x*60.+t*1.3)*.5)*.0011*y*(.5+hit*1.6);}
return texture2D(T,clamp(vec2(u.x,1.-u.y),.001,.999)).rgb;}
void main(){vec3 c=mixv<.999?look(A,Ad,fa,ca,wa):vec3(0.);if(mixv>.001){vec3 b=look(B,Bd,fb,cb,wb);c=mix(c,b,mixv);}
vec2 q=(v-.5)*vec2(res.x/res.y,1.);
if(veil>.001){float r=length(q),z=1.6-veil*.9;float m=fbm(q*2.4*z+vec2(t*.03,-t*.02)+3.)*.62+fbm(q*5.*z-vec2(t*.05,0.))*.38;float k=smoothstep(1.-veil*1.25,1.35-veil*1.25,m+(1.-dark)*.12*r);k=mix(k,smoothstep(1.15,.0,r/(veil*1.9+.001)),dark);k=max(k,smoothstep(.82,1.,veil));c=mix(c,fog*(.86+.2*m*(1.-dark)),k);}
c*=1.-.32*smoothstep(.35,1.15,length((v-.5)*vec2(1.,.9)))-.16*smoothstep(.55,0.,v.y);gl_FragColor=vec4(c,1.);}`;
  const mk = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  let P; try { P = gl.createProgram(); gl.attachShader(P, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(P, mk(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw new Error("link"); } catch (e) { console.warn(e); return; }
  gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const loc = gl.getAttribLocation(P, "a"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = {}; for (const n of ["A", "Ad", "B", "Bd", "fa", "fb", "ca", "cb", "sh", "res", "t", "mixv", "veil", "wa", "wb", "dark", "fog"]) U[n] = gl.getUniformLocation(P, n); ["A", "Ad", "B", "Bd"].forEach((n, i) => gl.uniform1i(U[n], i));
  const S = scenes.map((e) => ({ src: e.querySelector("img"), ok: 0, w: 1, h: 1, water: +e.dataset.water || 0, tex: gl.createTexture(), dep: gl.createTexture() }));
  const put = (tex, im) => { gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); };
  const load = async (i) => { const s = S[i]; if (!s || s.ok) return; s.ok = 1; try { const c = new Image(), d = new Image(); c.src = s.src.currentSrc || s.src.src; d.src = (s.src.currentSrc || s.src.src).replace(/\.webp$/, "-d.webp"); await Promise.all([c.decode(), d.decode()]); put(s.tex, c); put(s.dep, d); s.w = c.naturalWidth; s.h = c.naturalHeight; s.ok = 2; if (!i) sec.classList.add("live"); } catch { s.ok = 0; } };
  S.forEach((s) => { s.src.loading = "eager"; }); load(0).then(() => load(1)).then(() => load(2)).then(() => load(3));
  let W = 1, H = 1, q = Math.min(1.5, devicePixelRatio || 1), at = 0, to = 0, mx = 0, my = 0, tx = 0, ty = 0, last = 0, slow = 0, seen = true, was = -1;
  const size = () => { W = cv.clientWidth; H = cv.clientHeight; const k = Math.min(q, 1920 / W); cv.width = Math.max(2, W * k | 0); cv.height = Math.max(2, H * k | 0); gl.viewport(0, 0, cv.width, cv.height); };
  const goal = () => { const r = sec.getBoundingClientRect(), room = r.height - innerHeight; to = Math.min(1, Math.max(0, -r.top / room)) * N; };
  const ease = (x) => x * x * (3 - 2 * x), lerp = (a, b, k) => a + (b - a) * k, FOG = [[0.93, 0.97, 1], [0.05, 0.025, 0.03], [1, 0.8, 0.56]], HALF = 0.17;
  // the part of the photo that fills the screen, and where the camera is
  const frame = (i, k) => { const s = S[i], c = CAM[i], tall = W / H < 0.85, [a, b] = tall ? c.p : [c.a, c.b], e = ease(Math.min(1, Math.max(0, k))), ia = s.w / s.h, wa = W / H; let fw = 1, fh = 1; if (wa > ia) fh = ia / wa; else fw = wa / ia; fw *= 0.94; fh *= 0.94; const x = lerp(a[0], b[0], e), y = lerp(a[1], b[1], e), z = lerp(c.z[0], c.z[1], e), v = 1 - z * (0.42 + 0.58 * c.e), hx = fw / 2 * v + 0.012, hy = fh / 2 * v + 0.012; return [[Math.min(1 - hx, Math.max(hx, x)), 1 - Math.min(1 - hy, Math.max(hy, y)), fw, fh], [0, 0, z]]; };
  const text = (i, e, k) => { const o = i === 0 && k < 0.4 ? 1 : i === N - 1 && k > 0.5 ? 1 : ease(Math.min(1, Math.max(0, Math.min((k - 0.14) / 0.14, (0.66 - k) / 0.16)))), d = (k - 0.5) * 2; e.style.opacity = o; e.style.visibility = o < 0.02 ? "hidden" : "visible"; e.style.transform = "translate3d(0," + (o < 1 ? -d * (1 - o) * 60 : 0) + "px,0) perspective(900px) rotateX(" + (o < 1 ? d * (1 - o) * 26 : 0) + "deg) scale(" + (1 + Math.max(0, d) * (1 - o) * 0.5) + ")"; };
  const tick = (now) => {
    requestAnimationFrame(tick); if (!seen || document.hidden) { last = now; return; } const dt = Math.min(0.1, (now - last) / 1000 || 0.016); last = now; goal(); at += (to - at) * (1 - Math.exp(-dt * 7)); if (Math.abs(to - at) < 0.0004) at = to; mx += (tx - mx) * Math.min(1, dt * 4); my += (ty - my) * Math.min(1, dt * 4);
    const pos = Math.min(N - 0.0001, at), i = Math.floor(pos), k = pos - i, up = k > 1 - HALF && i < N - 1, down = k < HALF && i > 0, A = up ? i : down ? i - 1 : i, B = Math.min(N - 1, A + 1), z = up ? (k - (1 - HALF)) / (2 * HALF) : down ? 0.5 + k / (2 * HALF) : 0, m = up || down ? Math.min(1, Math.max(0, (z - 0.4) / 0.2)) : 0, veil = up || down ? Math.sin(z * Math.PI) : 0;
    scenes.forEach((e, j) => text(j, e.querySelector(".tx"), pos - j)); const near = Math.min(N - 1, Math.floor(pos + 0.08)); if (near !== was) { was = near; rail.forEach((a, j) => (j === near ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"))); } sec.toggleAttribute("data-go", pos > 0.12); sec.style.setProperty("--shade", (1 - veil).toFixed(2));
    if (S[A].ok < 2 || (m > 0 && S[B].ok < 2)) { load(A); load(B); return; }
    const [fa, ca] = frame(A, pos - A), [fb, cb] = frame(B, pos - B), bind = (n, x) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, x); }; bind(0, S[A].tex); bind(1, S[A].dep); bind(2, S[S[B].ok > 1 ? B : A].tex); bind(3, S[S[B].ok > 1 ? B : A].dep);
    gl.uniform4fv(U.fa, fa); gl.uniform4fv(U.fb, fb); gl.uniform3fv(U.ca, ca); gl.uniform3fv(U.cb, cb); gl.uniform2f(U.sh, mx * 0.03 + Math.sin(now / 4200) * 0.004, my * 0.02 + Math.cos(now / 5100) * 0.003); gl.uniform2f(U.res, W, H); gl.uniform1f(U.t, now / 1000); gl.uniform1f(U.mixv, m); gl.uniform1f(U.veil, veil); gl.uniform1f(U.wa, S[A].water); gl.uniform1f(U.wb, S[B].water); gl.uniform1f(U.dark, A === 1 ? 1 : 0); gl.uniform3fv(U.fog, FOG[Math.min(A, FOG.length - 1)]); gl.drawArrays(gl.TRIANGLES, 0, 3);
    slow = slow * 0.95 + dt * 0.05; if (slow > 0.034 && q > 0.6 && now > 4000) { q *= 0.8; slow = 0.016; size(); }
  };
  addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { tx = e.clientX / innerWidth * 2 - 1; ty = 1 - e.clientY / innerHeight * 2; } }, { passive: true });
  rail.forEach((a, j) => { a.onclick = (e) => { e.preventDefault(); const r = sec.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + (r.height - innerHeight) * Math.min(1, (j + (j ? 0.46 : 0)) / N), behavior: "smooth" }); }; });
  new IntersectionObserver((x) => { seen = x[0].isIntersecting; }).observe(sec); new ResizeObserver(size).observe(cv); sec.classList.add("on"); size(); goal(); at = to; requestAnimationFrame(tick); window.__fly = { set: (x) => { at = to = x; } };
  // ---- the trip cards stand up as they come in
  const cards = [...document.querySelectorAll(".trip li")], rise = () => cards.forEach((c, i) => { const r = c.getBoundingClientRect(), k = Math.min(1, Math.max(0, (innerHeight * 1.02 - r.top - i * 46) / (innerHeight * 0.55))); c.style.setProperty("--k", ease(k).toFixed(3)); }); addEventListener("scroll", rise, { passive: true }); addEventListener("resize", rise); rise();
})();
