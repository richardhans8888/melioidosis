// Visual scroll scenes for the article: zooming maps, the drawn disease,
// a year you scroll through, the big AUC number, and the soil simulator.
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { drawCharts, drawControls } from "./charts";

const NS = "http://www.w3.org/2000/svg";
const RED = "#D0243F", BLUE = "#2B6CB0", SOIL = "#9A6230", GOLD = "#D99A2B", GREEN = "#3E8E41", ORANGE = "#E07B24", GREY = "#B5B1AA", INK = "#161616";
function el(tag, attrs, parent, text) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (text != null) e.textContent = text;
  if (parent) parent.appendChild(e);
  return e;
}
const weekCol = w => { const t = Math.max(0, Math.min(1, (w - 31) / 5)); const a = [43, 108, 176], b = [208, 36, 63]; return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(",")})`; };

export function initArticle(root, D, TW, WORLD) {
  gsap.registerPlugin(ScrollTrigger);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)];

  const il = $("#illo"); if (il && innerWidth < 860) il.setAttribute("preserveAspectRatio", "xMidYMid meet");
  drawCharts(root, D);
  drawControls($("#controls"));
  drawYears($("#years"), TW.by_year);
  const mapA = buildMap($("#mapA"), WORLD, reduce);
  const mapB = buildMap($("#mapB"), WORLD, reduce);
  setupMapA(mapA, WORLD);
  setupMapB(mapB, WORLD, D, $("#legB"));
  const season = drawSeason($("#season-chart"), TW.Kaoping);
  const stopSim = initSim(root);

  // which state each card puts its scene in
  const scenes = [
    ["#where", i => { mapA.state(i); $("#insetYears").classList.toggle("on", i >= 3); }],
    ["#how", i => illo(root, i)],
    ["#tests", i => { mapB.state(i); $("#insetAfrica").classList.toggle("on", i === 3); }],
    ["#pipeline", i => { for (let k = 1; k <= 7; k++) $("#p" + k).classList.toggle("on", k <= i + 1); }],
  ];

  const ctx = gsap.context(() => {
    ScrollTrigger.create({ trigger: ".hero", start: "bottom 60px", onEnter: () => $("#topbar").classList.add("show"), onLeaveBack: () => $("#topbar").classList.remove("show") });
    gsap.to("#readbar", { scaleX: 1, ease: "none", scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: 0.3 } });

    scenes.forEach(([sel, fn]) => {
      const cards = $$(`${sel} .card`);
      cards.forEach((c, i) => ScrollTrigger.create({ trigger: c, start: "top 75%", end: "bottom 25%", onEnter: () => fn(i), onEnterBack: () => fn(i) }));
      fn(0);
    });

    // the year you scroll through
    ScrollTrigger.create({ trigger: "#when", start: "top top", end: "bottom bottom", scrub: true, onUpdate: s => season.at(s.progress) });
    season.at(0);

    // the robot-student scene
    const num = $("#aucnum"), tag = $("#auctag"), scene = $("#aucscene"), fill = $("#aucfill"), lab = $("#auclab"), cur = { v: 83 };
    const TAG = ["The test", "Check 1 of 4", "Check 2 of 4", "Check 3 of 4", "Check 4 of 4", "The verdict"];
    const LAB = ["Robot's score", "Robot's score", "Robot's score", "Calendar kid's score", "Robot's score", "Robot's score"];
    $$("#models .card").forEach((c, i) => ScrollTrigger.create({ trigger: c, start: "top 70%", end: "bottom 30%",
      onToggle: s => {
        if (!s.isActive) return;
        const v = Math.round(+c.dataset.v * 100), col = c.dataset.c;
        gsap.to(cur, { v, duration: reduce ? 0 : 0.9, ease: "power3.out", onUpdate: () => { num.textContent = Math.round(cur.v); } });
        gsap.to(fill, { attr: { width: 880 * v / 100 }, duration: reduce ? 0 : 0.9, ease: "power3.out" });
        fill.style.fill = col; num.style.color = col; tag.style.color = col; tag.textContent = TAG[i] || c.dataset.t; lab.textContent = LAB[i];
        scene.setAttribute("class", "s" + i);
      } }));

    if (reduce) return;
    $$("[data-par]").forEach(img => gsap.fromTo(img, { yPercent: -5 }, { yPercent: 5, ease: "none", scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true } }));
  }, root);

  return () => { ctx.revert(); stopSim(); mapA.kill(); mapB.kill(); ScrollTrigger.getAll().forEach(t => t.kill()); };
}

/* ---------------- zoomable map ---------------- */
function buildMap(svg, W, reduce) {
  svg.innerHTML = "";
  const vb = { x: 0, y: 0, w: W.W, h: W.H };
  el("path", { d: W.sphere, fill: "#EAF1F6" }, svg);
  el("path", { d: W.grat, class: "grat" }, svg);
  el("path", { d: W.land, class: "land" }, svg);
  const det = {};
  for (const k in W.detail) { const g = el("g", { class: "det" }, svg); el("path", { d: W.detail[k].land, class: "land" }, g); el("path", { d: W.detail[k].borders, class: "bord" }, g); det[k] = g; }
  el("path", { d: W.borders, class: "bord", opacity: 0.6 }, svg);
  const top = el("g", {}, svg);
  const marks = []; // {el, r, kind:'c'|'t', dx}
  const layer = name => { const g = el("g", { class: "lyr", style: "opacity:0" }, top); g.dataset.name = name; return g; };
  const dot = (g, [x, y], r, fill, extra = {}) => { const c = el("circle", { cx: x, cy: y, r, fill, stroke: "#fff", "stroke-width": 1.4, ...extra }, g); marks.push({ e: c, r, kind: "c" }); return c; };
  const label = (g, [x, y], txt, dx = 10, size = 13, extra = {}) => { const t = el("text", { x: x, y: y, ...extra }, g, txt); marks.push({ e: t, kind: "t", x, y, dx, size }); return t; };
  const apply = () => {
    svg.setAttribute("viewBox", `${vb.x} ${vb.y} ${vb.w} ${vb.h}`);
    const k = Math.max(vb.w / W.W, vb.h / W.H);
    for (const m of marks) {
      if (m.kind === "c") m.e.setAttribute("r", m.r * k);
      else { m.e.setAttribute("x", m.x + m.dx * k); m.e.setAttribute("y", m.y + m.size * 0.35 * k); m.e.setAttribute("font-size", m.size * k); }
    }
  };
  let tw = null, curView = "";
  const view = (name, layers) => {
    if (name === curView) return; curView = name;
    const t = W.views[name];
    for (const k in det) det[k].style.opacity = k === name ? 1 : 0;
    tw && tw.kill();
    tw = gsap.to(vb, { x: t[0], y: t[1], w: t[2], h: t[3], duration: reduce ? 0 : 1.5, ease: "power2.inOut", onUpdate: apply });
  };
  apply();
  return { svg, layer, dot, label, view, apply, marks, kill: () => tw && tw.kill(), state: () => {} };
}

function show(map, names) { map.svg.querySelectorAll(".lyr").forEach(g => { g.style.opacity = names.includes(g.dataset.name) ? 1 : 0; }); }

function setupMapA(m, W) {
  const all = m.layer("all"), col = { train: GOLD, zs: BLUE, afcase: RED, env: GREEN };
  W.pts.forEach(p => p.t === "pred" ? m.dot(all, p.xy, 4, "#fff", { stroke: INK, "stroke-width": 1.6 }) : m.dot(all, p.xy, p.t === "train" ? 7 : 4.5, col[p.t]));
  const tw = m.layer("tw"), others = [];
  W.tw.forEach(p => {
    const g = el("g", {}, tw); if (p.n !== "Kaoping") others.push(g);
    m.dot(g, p.xy, Math.max(4, Math.sqrt(p.c) * 1.25), RED, { "fill-opacity": 0.6, stroke: RED, "stroke-width": 1.5 });
    m.label(g, p.xy, `${p.n} · ${p.c}`, Math.max(6, Math.sqrt(p.c) * 1.25) + 4, p.n === "Kaoping" ? 15 : 12);
  });
  m.apply();
  m.state = i => {
    m.view(i === 0 ? "tropics" : "taiwan");
    show(m, i === 0 ? ["all"] : ["tw"]);
    others.forEach(g => { g.style.opacity = i >= 2 ? 0.25 : 1; g.style.transition = "opacity .5s"; });
  };
}

function setupMapB(m, W, D, leg) {
  const tim = D.tim.filter(r => r.g === "zs");
  const errOf = n => { const f = n.toLowerCase().split(/[ ,/]/)[0]; const r = tim.find(t => t.s.toLowerCase().startsWith(f)); return r ? r.soil : null; };
  const zs = m.layer("zs"), zsErr = m.layer("zsErr");
  W.pts.filter(p => p.t === "zs" || p.t === "train").forEach(p => {
    m.dot(zs, p.xy, p.t === "train" ? 7 : 5, p.t === "train" ? GOLD : BLUE);
    if (p.t === "train") { m.dot(zsErr, p.xy, 7, GOLD); return; }
    const e = errOf(p.n); m.dot(zsErr, p.xy, 5.5, e == null ? GREY : e <= 1 ? GREEN : ORANGE);
  });
  const afd = m.layer("afd");
  W.afd.forEach(p => { m.dot(afd, p.xy, Math.max(4, Math.sqrt(p.c) * 4), RED, { "fill-opacity": 0.75 }); m.label(afd, p.xy, p.c > 1 ? `${p.n} · ${p.c}` : p.n, Math.max(6, Math.sqrt(p.c) * 4) + 4, p.c > 1 ? 13 : 11); });
  const pred = m.layer("pred"), kout = m.layer("kout");
  W.pts.filter(p => p.t === "pred").forEach(p => {
    m.dot(pred, p.xy, 6, weekCol(p.pk));
    if (["Mopti", "Kano", "Abidjan", "Bamako", "Niamey"].includes(p.n)) m.label(pred, p.xy, p.n, 9, 11);
    if (p.n === "Koutiala") { m.dot(kout, p.xy, 13, "none", { stroke: INK, "stroke-width": 2.5 }); m.label(kout, p.xy, `Koutiala · peak week ${Math.round(p.pk)}`, 17, 15); }
  });
  m.apply();
  const L = {
    zs: `<span><i style="background:${GOLD}"></i>Taiwan</span><span><i style="background:${BLUE}"></i>Test sites</span>`,
    err: `<span><i style="background:${GREEN}"></i>Within a month</span><span><i style="background:${ORANGE}"></i>More than a month off</span>`,
    af: `<span><i style="background:${RED}"></i>African cases with a known month</span>`,
    wa: `<span><i style="background:${weekCol(31)}"></i>Peak by week 31</span><span><i style="background:${weekCol(34)}"></i>Week 34</span><span><i style="background:${weekCol(36)}"></i>Week 36+</span>`,
  };
  m.state = i => {
    m.view(i <= 1 ? "tropics" : i <= 3 ? "indian" : "wafrica");
    show(m, [["zs"], ["zsErr"], ["afd"], ["afd"], ["pred"], ["pred", "kout"]][i]);
    leg.innerHTML = [L.zs, L.err, L.af, L.af, L.wa, L.wa][i];
  };
}

/* ---------------- the disease, step by step ---------------- */
function illo(root, i) {
  const q = s => root.querySelector(s);
  q("#illorain").style.opacity = i === 1 ? 1 : 0;
  const w = q("#water"); w.setAttribute("y", i >= 1 ? 330 : 700); w.setAttribute("height", i >= 1 ? 370 : 0);
  q("#bugs").querySelectorAll(":scope > g").forEach(g => { g.style.transform = i >= 1 ? "translateY(-260px)" : "none"; });
  q("#lbl0").style.opacity = i === 0 ? 1 : 0;
  q("#lbl1").style.opacity = i === 1 ? 1 : 0;
  q("#person").style.opacity = i >= 2 ? 1 : 0;
  q("#cell").style.opacity = i >= 3 ? 1 : 0;
  q("#sick").style.opacity = i >= 4 ? 1 : 0;
}

/* ---------------- cases per year ---------------- */
function drawYears(svg, byYear) {
  svg.innerHTML = "";
  const ys = Object.keys(byYear).map(Number), vs = ys.map(y => byYear[y]);
  const x0 = 34, x1 = 512, y0 = 215, y1 = 24, max = 130, bw = (x1 - x0) / ys.length;
  const Y = v => y0 - (v / max) * (y0 - y1), g = el("g", { class: "gl" }, svg);
  [0, 40, 80, 120].forEach(t => { el("line", { x1: x0, x2: x1, y1: Y(t), y2: Y(t) }, g); el("text", { x: x0 - 6, y: Y(t) + 4, "text-anchor": "end", class: "ax" }, svg, t); });
  ys.forEach((y, i) => {
    const hl = y === 2005 || y === 2024, x = x0 + i * bw + 1.5;
    el("rect", { x, y: Y(vs[i]), width: bw - 3, height: y0 - Y(vs[i]), fill: hl ? RED : GREY });
    if (hl) el("text", { x: x + (bw - 3) / 2, y: Y(vs[i]) - 6, "text-anchor": "middle", class: "axl", fill: RED }, svg, `${y}: ${vs[i]}`);
    if (y % 5 === 0) el("text", { x: x + (bw - 3) / 2, y: y0 + 18, "text-anchor": "middle", class: "ax" }, svg, y);
  });
}

/* ---------------- a year you scroll through ---------------- */
function drawSeason(svg, k) {
  svg.innerHTML = "";
  const x0 = 50, x1 = 970, y0 = 390, y1 = 50, X = w => x0 + (w - 1) / 51 * (x1 - x0), Y = v => y0 - v * (y0 - y1);
  const norm = a => { const m = Math.max(...a); return a.map(v => v / m); };
  const sm3 = a => a.map((v, i) => (a[Math.max(0, i - 1)] + v + a[Math.min(a.length - 1, i + 1)]) / 3);
  const cs = norm(k.cases_s), rn = norm(sm3(k.rain)), sn = norm(k.sat);
  const line = a => a.map((v, i) => `${i ? "L" : "M"}${X(i + 1).toFixed(1)},${Y(v).toFixed(1)}`).join("");
  const area = a => `${line(a)}L${X(52)},${y0}L${X(1)},${y0}Z`;
  const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  const defs = el("defs", {}, svg), cp = el("clipPath", { id: "upto" }, defs), cr = el("rect", { x: 0, y: 0, width: x0, height: 440 }, cp);
  const g = el("g", { class: "gl" }, svg);
  [0.25, 0.5, 0.75, 1].forEach(t => el("line", { x1: x0, x2: x1, y1: Y(t), y2: Y(t) }, g));
  MONTHS.forEach((m, i) => el("text", { x: X(i * 4.345 + 2.6), y: y0 + 24, "text-anchor": "middle", class: "ax" }, svg, m[0] + m.slice(1).toLowerCase()));
  el("line", { x1: x0, x2: x1, y1: y0, y2: y0, stroke: "#9A9A9A" }, svg);
  const wet = sn.map((v, i) => v >= 0.97 ? i + 1 : 0).filter(Boolean), w0 = wet[0], w1 = wet[wet.length - 1];
  const band = el("rect", { x: X(w0), y: y1, width: 0, height: y0 - y1, fill: SOIL, opacity: 0.13 }, svg);
  const bandT = el("text", { x: X(w0) + 8, y: y1 + 18, class: "axl", fill: SOIL, opacity: 0 }, svg, "soil full");
  const drawn = el("g", { "clip-path": "url(#upto)" }, svg);
  el("path", { d: area(cs), fill: RED, opacity: 0.15 }, drawn);
  el("path", { d: line(cs), fill: "none", stroke: RED, "stroke-width": 3.5 }, drawn);
  el("path", { d: line(rn), fill: "none", stroke: BLUE, "stroke-width": 2.6 }, drawn);
  el("path", { d: line(sn), fill: "none", stroke: SOIL, "stroke-width": 3.5 }, drawn);
  const cursor = el("line", { x1: X(1), x2: X(1), y1: y1 - 10, y2: y0, stroke: INK, "stroke-width": 1.5 }, svg);
  const mk = (w, c, a, b) => {
    const gg = el("g", { opacity: 0, style: "transition:opacity .4s" }, svg);
    el("line", { x1: X(w), x2: X(w), y1: y1 - 6, y2: y0, stroke: c, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, gg);
    el("text", { x: X(w) + 7, y: y1 + 44, class: "axl", fill: c }, gg, a);
    el("text", { x: X(w) + 7, y: y1 + 62, class: "ax" }, gg, b);
    return gg;
  };
  const mRain = mk(k.peak_rain, BLUE, "Heaviest rain", `week ${k.peak_rain}, mid-June`);
  const mCase = mk(k.peak_case, RED, "Most cases", `week ${k.peak_case}, early August`);
  const leg = el("g", {}, svg);
  [["cases", RED], ["rainfall", BLUE], ["soil wetness", SOIL]].forEach(([t, c], i) => { el("rect", { x: x0 + i * 130, y: 10, width: 18, height: 4, fill: c }, leg); el("text", { x: x0 + i * 130 + 24, y: 16, class: "ax" }, leg, t); });
  const month = document.getElementById("month");
  return {
    at(p) {
      const w = 1 + Math.min(1, Math.max(0, p / 0.92)) * 51;
      cr.setAttribute("width", X(w));
      cursor.setAttribute("x1", X(w)); cursor.setAttribute("x2", X(w));
      month.textContent = MONTHS[Math.min(11, Math.floor((w - 1) / 4.345))];
      mRain.style.opacity = w >= k.peak_rain ? 1 : 0;
      mCase.style.opacity = w >= k.peak_case ? 1 : 0;
      band.setAttribute("width", Math.max(0, X(Math.min(w, w1)) - X(w0)));
      bandT.setAttribute("opacity", w >= w0 + 3 ? 1 : 0);
    },
  };
}

/* ---------------- soil bucket simulator ---------------- */
function initSim(root) {
  const g = root.querySelector("#simbugs"), bugs = [];
  g.innerHTML = "";
  let start = 0.15;
  for (let i = 0; i < 8; i++) {
    const x = 115 + i * 47, b = document.createElementNS(NS, "g");
    b.style.transition = `transform 1.1s cubic-bezier(.3,.7,.3,1) ${i * 40}ms`;
    b.innerHTML = `<rect x="${x - 16}" y="340" width="32" height="12" rx="6" fill="${RED}" opacity=".55"/><circle cx="${x - 10}" cy="346" r="3.6" fill="${RED}"/><circle cx="${x + 10}" cy="346" r="3.6" fill="${RED}"/>`;
    g.appendChild(b); bugs.push(b);
  }
  const rain = root.querySelector("#rain"), water = root.querySelector("#simwater"), dry = root.querySelector("#dry"), wet = root.querySelector("#wet");
  const upd = () => {
    const mm = +rain.value, lv = Math.min(start + mm / 150, 1);
    root.querySelector("#rainv").textContent = mm + " mm";
    water.setAttribute("y", 380 - 330 * lv); water.setAttribute("height", 330 * lv);
    root.querySelector("#pct").textContent = Math.round(lv * 100) + "% full";
    const up = lv >= 0.8;
    bugs.forEach((b, i) => { b.style.transform = up ? `translateY(${-262 - (i % 3) * 14}px)` : "translateY(0)"; });
    const v = root.querySelector("#verdict");
    v.textContent = up ? "Saturated. The bacteria reach the surface." : "The soil soaks it up. The bacteria stay deep.";
    v.style.color = up ? RED : "#3E7B35";
  };
  const set = s => { start = s; dry.setAttribute("aria-pressed", s < 0.5); wet.setAttribute("aria-pressed", s > 0.5); upd(); };
  const a = () => set(0.15), b = () => set(0.7);
  dry.addEventListener("click", a); wet.addEventListener("click", b); rain.addEventListener("input", upd); upd();
  return () => { dry.removeEventListener("click", a); wet.removeEventListener("click", b); rain.removeEventListener("input", upd); };
}
