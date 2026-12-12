// All scroll motion, the globe, the soil simulator and the charts.
// initStory runs once on the client and returns a cleanup function.
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { drawCharts } from "./charts";

export function initStory(root, D) {
  gsap.registerPlugin(ScrollTrigger);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const off = [];
  const on = (t, e, f, o) => { t.addEventListener(e, f, o); off.push(() => t.removeEventListener(e, f, o)); };
  const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)];

  // smooth scroll
  let lenis = null;
  if (!reduce) {
    lenis = new Lenis({ lerp: 0.09 });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = t => lenis.raf(t * 1000);
    gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0);
    off.push(() => gsap.ticker.remove(tick));
  }
  $$('a[href^="#"]').forEach(a => on(a, "click", e => {
    const t = document.querySelector(a.getAttribute("href")); if (!t) return;
    e.preventDefault(); lenis ? lenis.scrollTo(t, { duration: 1.6 }) : t.scrollIntoView();
  }));

  drawCharts(root, D);
  const stopSim = initSim(root);
  const stopGlobe = initGlobe(root, D, reduce);

  const ctx = gsap.context(() => {
    gsap.to(".progress", { scaleX: 1, ease: "none", scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: 0.3 } });
    if (reduce) return;

    // split headings into words that blur in
    $$(".split").forEach(h => {
      if (!h.dataset.split) {
        h.dataset.split = "1";
        const walk = node => [...node.childNodes].forEach(n => {
          if (n.nodeType === 3) {
            const frag = document.createDocumentFragment();
            n.textContent.split(/(\s+)/).forEach(part => {
              if (!part) return;
              if (/^\s+$/.test(part)) frag.appendChild(document.createTextNode(part));
              else { const sp = document.createElement("span"); sp.className = "ln"; sp.textContent = part; frag.appendChild(sp); }
            });
            n.replaceWith(frag);
          } else if (n.nodeType === 1 && !n.classList.contains("ln")) walk(n);
        });
        walk(h);
      }
      if (h.closest(".hero")) return;
      gsap.from(h.querySelectorAll(".ln"), { yPercent: 60, opacity: 0, filter: "blur(10px)", duration: 1, ease: "power3.out", stagger: 0.05,
        scrollTrigger: { trigger: h, start: "top 85%", once: true } });
    });

    // hero: rise out of the clouds, then the word
    gsap.from(".hero .copy .ln", { yPercent: 70, opacity: 0, filter: "blur(12px)", duration: 1.2, ease: "power3.out", stagger: 0.06, delay: 0.15 });
    gsap.from(".hero .block", { y: 120, opacity: 0, duration: 1.6, ease: "power3.out", delay: 0.1 });
    gsap.timeline({ scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom bottom", scrub: 0.6 } })
      .to(".hero .copy", { y: -140, opacity: 0, duration: 0.2 }, 0)
      .to(".hero .scrollhint", { opacity: 0, duration: 0.06 }, 0)
      .to(".hero .block", { y: "-24vh", scale: 1.35, duration: 0.32, ease: "none" }, 0)
      .to(".clouds.front", { y: "26vh", duration: 0.32, ease: "none" }, 0)
      .to(".clouds.back", { y: "-8vh", opacity: 0.4, duration: 0.32, ease: "none" }, 0)
      .fromTo(".hero .mask", { opacity: 0 }, { opacity: 1, duration: 0.14 }, 0.26)
      .fromTo(".hero .word", { scale: 8 }, { scale: 1, duration: 0.46, ease: "power2.out" }, 0.26)
      .to(".hero .sub", { opacity: 1, duration: 0.12 }, 0.74);

    // photo grows from a card to the full screen
    gsap.timeline({ scrollTrigger: { trigger: ".grow", start: "top top", end: "bottom bottom", scrub: 0.6 } })
      .fromTo(".grow .frame", { clipPath: innerWidth < 900 ? "inset(14% 6% 14% 6% round 22px)" : "inset(18% 22% 18% 22% round 28px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", duration: 0.6, ease: "none" }, 0)
      .fromTo(".grow .frame img", { scale: 1.2 }, { scale: 1, duration: 0.6, ease: "none" }, 0)
      .to(".grow .over", { opacity: 1, y: 0, duration: 0.2 }, 0.55)
      .to(".grow .credit", { opacity: 1, duration: 0.1 }, 0.6);

    // counters
    $$(".collage [data-to]").forEach(el => {
      const to = +el.dataset.to, suf = el.dataset.suffix || "", o = { v: 0 };
      el.textContent = "0" + suf;
      gsap.to(o, { v: to, duration: 2.2, ease: "power3.out", onUpdate: () => { el.textContent = Math.round(o.v).toLocaleString("en-US") + suf; },
        scrollTrigger: { trigger: el, start: "top 88%", once: true } });
    });

    // reveals
    $$(".rv").forEach(el => gsap.from(el, { y: 50, opacity: 0, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%", once: true } }));

    // collage photos drift at different speeds
    $$(".collage .ph").forEach(ph => gsap.fromTo(ph, { y: () => -(+ph.dataset.speed) * innerHeight / 100 }, { y: () => (+ph.dataset.speed) * innerHeight / 100, ease: "none",
      scrollTrigger: { trigger: ".collage", start: "top bottom", end: "bottom top", scrub: true, invalidateOnRefresh: true } }));

    // row photos and CTA photo
    $$(".rowc .rt img").forEach(img => gsap.fromTo(img, { scale: 1.2 }, { scale: 1, ease: "none", scrollTrigger: { trigger: img.closest(".rowc"), start: "top bottom", end: "top 20%", scrub: true } }));
    gsap.fromTo(".cta-s > img", { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: ".cta-s", start: "top bottom", end: "bottom top", scrub: true } });

    // chevrons slide in one after another
    gsap.from(".chev svg", { xPercent: -80, opacity: 0, stagger: 0.14, ease: "none", scrollTrigger: { trigger: ".chev .row", start: "top 90%", end: "top 40%", scrub: true } });

    // history: the big year follows the list
    const yearBox = $(".history .year"), label = $(".history .ylabel");
    $$(".history li").forEach(li => ScrollTrigger.create({ trigger: li, start: "top 62%", end: "bottom 62%",
      onToggle: s => {
        if (!s.isActive) return;
        $$(".history li").forEach(x => x.classList.toggle("on", x === li));
        if (yearBox.textContent === li.dataset.y) return;
        yearBox.innerHTML = `<span>${li.dataset.y}</span>`; label.textContent = li.dataset.t;
        gsap.fromTo(yearBox.firstChild, { yPercent: s.direction > 0 ? 100 : -100 }, { yPercent: 0, duration: 0.55, ease: "power3.out" });
        yearBox.style.color = li.classList.contains("hl") ? "#E8326F" : "";
      } }));

    // AUC: the big number changes with each test
    const num = $("#aucnum"), fill = $("#aucfill"), tag = $("#auctag"), cur = { v: 0.826 };
    const fmt = v => v.toFixed(3).replace(/^0/, "");
    const steps = $$(".auc .step");
    steps.forEach((st, i) => ScrollTrigger.create({ trigger: st, start: i ? "top 65%" : "top bottom", ...(i < steps.length - 1 ? { endTrigger: steps[i + 1], end: "top 65%" } : { end: "bottom top" }),
      onToggle: s => {
        st.classList.toggle("on", s.isActive); if (!s.isActive) return;
        const v = +st.dataset.v, c = st.dataset.c;
        gsap.to(cur, { v, duration: 0.9, ease: "power3.out", onUpdate: () => { num.textContent = fmt(cur.v); } });
        gsap.to(fill, { width: `${Math.max(0, (v - 0.4) / 0.5 * 100)}%`, backgroundColor: c, duration: 0.9, ease: "power3.out" });
        num.style.color = c; tag.style.color = c; tag.textContent = st.dataset.t;
      } }));

    // chart bars grow in
    $$(".rcard").forEach(card => {
      const bars = card.querySelectorAll("[data-grow]");
      if (bars.length) gsap.from(bars, { attr: { width: 0 }, duration: 1.2, ease: "power3.out", stagger: 0.08, scrollTrigger: { trigger: card, start: "top 80%", once: true } });
      const dots = card.querySelectorAll("[data-pop]");
      if (dots.length) gsap.from(dots, { opacity: 0, duration: 0.6, stagger: 0.02, scrollTrigger: { trigger: card, start: "top 80%", once: true } });
    });
  }, root);

  return () => { ctx.revert(); lenis && lenis.destroy(); off.forEach(f => f()); stopSim(); stopGlobe(); ScrollTrigger.getAll().forEach(t => t.kill()); };
}

/* ---------------- soil bucket simulator ---------------- */
function initSim(root) {
  const NS = "http://www.w3.org/2000/svg", g = root.querySelector("#bugs"), bugs = [];
  g.innerHTML = "";
  let start = 0.15;
  for (let i = 0; i < 8; i++) {
    const x = 115 + i * 47, b = document.createElementNS(NS, "g");
    b.style.transition = `transform 1.1s cubic-bezier(.3,.7,.3,1) ${i * 40}ms`;
    b.innerHTML = `<rect x="${x - 16}" y="340" width="32" height="12" rx="6" fill="#E8326F" opacity=".45"/><circle cx="${x - 10}" cy="346" r="3.6" fill="#E8326F"/><circle cx="${x + 10}" cy="346" r="3.6" fill="#E8326F"/>`;
    g.appendChild(b); bugs.push(b);
  }
  const rain = root.querySelector("#rain"), water = root.querySelector("#water"), dry = root.querySelector("#dry"), wet = root.querySelector("#wet");
  const upd = () => {
    const mm = +rain.value, lv = Math.min(start + mm / 150, 1);
    root.querySelector("#rainv").textContent = mm + " mm";
    water.setAttribute("y", 380 - 330 * lv); water.setAttribute("height", 330 * lv);
    root.querySelector("#pct").textContent = Math.round(lv * 100) + "% full";
    const up = lv >= 0.8;
    bugs.forEach((b, i) => { b.style.transform = up ? `translateY(${-262 - (i % 3) * 14}px)` : "translateY(0)"; });
    const v = root.querySelector("#verdict");
    v.textContent = up ? "Soaked. The bacteria reach the surface." : "The soil soaks it up. The bacteria stay deep.";
    v.style.color = up ? "#E8326F" : "#13A88F";
  };
  const set = s => { start = s; dry.setAttribute("aria-pressed", s < 0.5); wet.setAttribute("aria-pressed", s > 0.5); upd(); };
  const a = () => set(0.15), b = () => set(0.7);
  dry.addEventListener("click", a); wet.addEventListener("click", b); rain.addEventListener("input", upd); upd();
  return () => { dry.removeEventListener("click", a); wet.removeEventListener("click", b); rain.removeEventListener("input", upd); };
}

/* ---------------- dotted globe ---------------- */
function initGlobe(root, D, reduce) {
  const cv = root.querySelector("#globe"), cx = cv.getContext("2d");
  const COL = { train: "#D99A2B", zs: "#3AA8DE", afcase: "#E8326F", env: "#13A88F", pred: "#F4F4F1" };
  const show = { train: true, zs: true, afcase: true, env: true, pred: true };
  const land = [];
  D.land.forEach((hex, i) => {
    const bits = BigInt("0x" + hex).toString(2).padStart(144, "0");
    for (let j = 0; j < 144; j++) if (bits[j] === "1") land.push([75 - 2.5 * i, -180 + 2.5 * j + 1.25]);
  });
  let W = 0, lam = 70, phi = 8, raf = 0, visible = false, drag = null, last = performance.now();
  const rad = Math.PI / 180;
  const size = () => { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); W = r.width; cv.width = W * d; cv.height = W * d; cx.setTransform(d, 0, 0, d, 0, 0); };
  const proj = (la, lo) => {
    const f = la * rad, l = (lo - lam) * rad, f0 = phi * rad;
    const c = Math.sin(f0) * Math.sin(f) + Math.cos(f0) * Math.cos(f) * Math.cos(l);
    const R = W * 0.46;
    return [W / 2 + R * Math.cos(f) * Math.sin(l), W / 2 - R * (Math.cos(f0) * Math.sin(f) - Math.sin(f0) * Math.cos(f) * Math.cos(l)), c];
  };
  const draw = () => {
    cx.clearRect(0, 0, W, W);
    const R = W * 0.46, g = cx.createRadialGradient(W * 0.4, W * 0.38, R * 0.1, W / 2, W / 2, R);
    g.addColorStop(0, "#1C2226"); g.addColorStop(1, "#0F1214");
    cx.fillStyle = g; cx.beginPath(); cx.arc(W / 2, W / 2, R, 0, 7); cx.fill();
    cx.strokeStyle = "#2A2E31"; cx.lineWidth = 1; cx.stroke();
    const dr = Math.max(1, W / 420);
    for (const [la, lo] of land) {
      const [x, y, c] = proj(la, lo); if (c <= 0) continue;
      cx.globalAlpha = 0.18 + 0.55 * c; cx.fillStyle = "#8A9296";
      cx.beginPath(); cx.arc(x, y, dr * 1.25, 0, 7); cx.fill();
    }
    cx.globalAlpha = 1;
    for (const p of D.pts) {
      if (!show[p.t]) continue;
      const [x, y, c] = proj(p.la, p.lo); if (c <= 0.02) continue;
      const r = (p.t === "train" ? 7 : p.t === "zs" ? 4.6 : 3.8) * dr;
      cx.globalAlpha = Math.min(1, 0.3 + c);
      if (p.t === "pred") { cx.strokeStyle = COL.pred; cx.lineWidth = 1.6 * dr; cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.stroke(); }
      else {
        cx.fillStyle = COL[p.t]; cx.shadowColor = COL[p.t]; cx.shadowBlur = 12 * dr;
        cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fill(); cx.shadowBlur = 0;
        if (p.t === "train") { cx.strokeStyle = COL.train; cx.lineWidth = 1.2; cx.globalAlpha *= 0.5; cx.beginPath(); cx.arc(x, y, r * 2.6, 0, 7); cx.stroke(); }
      }
    }
    cx.globalAlpha = 1;
  };
  const loop = t => {
    const dt = Math.min(64, t - last); last = t;
    if (!drag && !reduce) lam -= dt * 0.006;
    draw();
    raf = visible ? requestAnimationFrame(loop) : 0;
  };
  size(); draw();
  const ro = new ResizeObserver(() => { size(); draw(); }); ro.observe(cv);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } });
  io.observe(cv);
  const down = e => { drag = { x: e.clientX, y: e.clientY, lam, phi }; cv.setPointerCapture(e.pointerId); cv.style.cursor = "grabbing"; };
  const move = e => { if (!drag) return; lam = drag.lam - (e.clientX - drag.x) * 0.35; phi = Math.max(-60, Math.min(60, drag.phi + (e.clientY - drag.y) * 0.25)); if (reduce) draw(); };
  const up = () => { drag = null; cv.style.cursor = ""; };
  cv.addEventListener("pointerdown", down); cv.addEventListener("pointermove", move); cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
  const chips = [...root.querySelectorAll(".chip")];
  const tog = e => { const b = e.currentTarget, k = b.dataset.g; show[k] = !show[k]; b.setAttribute("aria-pressed", show[k]); draw(); };
  chips.forEach(c => c.addEventListener("click", tog));
  return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); chips.forEach(c => c.removeEventListener("click", tog));
    cv.removeEventListener("pointerdown", down); cv.removeEventListener("pointermove", move); cv.removeEventListener("pointerup", up); cv.removeEventListener("pointercancel", up); };
}
