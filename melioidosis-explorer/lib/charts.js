// SVG charts for the results section. Colours: teal = soil, pink = rain.
import W19 from "./sites19.json";
const NS = "http://www.w3.org/2000/svg";
const SOIL = "#9A6230", RAIN = "#2B6CB0", MUTE = "#B5B1AA", INK = "#161616";

function el(tag, attrs, parent, text) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (text != null) e.textContent = text;
  if (parent) parent.appendChild(e);
  return e;
}

function hbars(svg, rows, { x0, x1, lo, hi, rowH, top, fmt, ticks, ref, refLabel }) {
  const X = v => x0 + (v - lo) / (hi - lo) * (x1 - x0), g = el("g", { class: "gl" }, svg), h = rows.length * rowH;
  ticks.forEach(t => {
    el("line", { x1: X(t), x2: X(t), y1: top - 6, y2: top + h }, g);
    el("text", { x: X(t), y: top + h + 20, "text-anchor": "middle", class: "ax" }, svg, fmt(t));
  });
  rows.forEach((r, i) => {
    const y = top + i * rowH;
    el("text", { x: x0 - 14, y: y + rowH / 2 + 4, "text-anchor": "end", class: "lb", "font-weight": r.bold ? 700 : 500 }, svg, r.label);
    el("rect", { x: X(lo), y: y + rowH * 0.2, width: Math.max(2, X(r.v) - X(lo)), height: rowH * 0.6, rx: 6, fill: r.c, "data-grow": "" }, svg);
    el("text", { x: X(r.v) + 8, y: y + rowH / 2 + 4, class: "vl", fill: r.c === MUTE ? "#6B6B6B" : r.c }, svg, r.txt ?? fmt(r.v));
  });
  if (ref != null) {
    el("line", { x1: X(ref), x2: X(ref), y1: top - 14, y2: top + h, stroke: INK, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, svg);
    el("text", { x: X(ref) + 6, y: top - 16, class: "lbm" }, svg, refLabel);
  }
}

export function drawControls(svg) {
  if (!svg) return;
  svg.innerHTML = "";
  const rows = [["All 185 features, all regions pooled", 0.826, "#2B6CB0"],
                ["Case weeks shuffled inside each region", 0.812, "#C21F3A"],
                ["No weather at all, one number per region", 0.817, "#C21F3A"],
                ["Seasonal calendar, no machine learning", 0.662, "#B07A1F"],
                ["All 185 features, inside one region", 0.643, "#2B6CB0"],
                ["Weather anomalies, inside one region", 0.611, "#2B6CB0"],
                ["Moved to a region it never saw", 0.481, "#C21F3A"]];
  const x0 = 330, x1 = 850, lo = 0.4, hi = 0.9, top = 26, rh = 46;
  const X = v => x0 + (v - lo) / (hi - lo) * (x1 - x0), g = el("g", { class: "gl" }, svg);
  [0.4, 0.5, 0.6, 0.7, 0.8, 0.9].forEach(t => {
    el("line", { x1: X(t), x2: X(t), y1: top - 6, y2: top + rows.length * rh }, g);
    el("text", { x: X(t), y: top + rows.length * rh + 22, "text-anchor": "middle", class: "ax" }, svg, t.toFixed(1));
  });
  rows.forEach(([lab, v, c], i) => {
    const y = top + i * rh;
    el("text", { x: x0 - 14, y: y + rh / 2 + 4, "text-anchor": "end", class: "lb" }, svg, lab);
    el("rect", { x: X(lo), y: y + rh * 0.22, width: X(v) - X(lo), height: rh * 0.56, rx: 4, fill: c }, svg);
    el("text", { x: X(v) + 8, y: y + rh / 2 + 4, class: "vl", fill: c }, svg, v.toFixed(3));
  });
  el("line", { x1: X(0.5), x2: X(0.5), y1: top - 16, y2: top + rows.length * rh, stroke: INK, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, svg);
  el("text", { x: X(0.5) + 6, y: top - 14, class: "ax" }, svg, "coin flip");
}

export function drawCharts(root, D) {
  const q = id => { const s = root.querySelector(id) || document.createElementNS(NS, "svg"); s.innerHTML = ""; return s; };

  hbars(q("#timing"), [
    { label: "Rainfall", v: 6.07, c: RAIN, txt: "6.1 wk" },
    { label: "ERA5-Land soil", v: 3.08, c: MUTE, txt: "3.1 wk" },
    { label: "Our soil bucket", v: 2.48, c: SOIL, txt: "2.5 wk", bold: 1 },
    { label: "NASA soil wetness", v: 1.86, c: MUTE, txt: "1.9 wk" },
  ], { x0: 150, x1: 400, lo: 0, hi: 7, rowH: 46, top: 14, fmt: v => v + "", ticks: [0, 2, 4, 6] });

  for (const id of ["#africa", "#africa2", "#africa3"]) hbars(q(id), [
    { label: "A random month", v: 0.5, c: MUTE },
    { label: "Rainfall", v: 0.64, c: RAIN },
    { label: "Soil wetness", v: 0.67, c: SOIL, bold: 1 },
  ], { x0: 150, x1: 400, lo: 0, hi: 1, rowH: 56, top: 26, fmt: v => v.toFixed(2), ticks: [0, 0.25, 0.5, 0.75, 1] });

  // read-outs: mean peak error at 19 zero-shot sites
  hbars(q("#readouts"), W19.summary.map(r => ({
    label: { wetness: "How wet the soil is", sat_days: "Days the soil is full", overflow: "Water soil can't hold", rain: "Rain only" }[r.readout],
    v: r.mean_err_months, c: r.readout === "overflow" ? SOIL : r.readout === "rain" ? RAIN : MUTE, bold: r.readout === "overflow" ? 1 : 0,
    txt: `${Math.round(r.mean_err_months * 30.4)} days`,
  })).sort((a, b) => b.v - a.v), { x0: 160, x1: 390, lo: 0, hi: 1, rowH: 46, top: 14, fmt: v => Math.round(v * 30.4) + "d", ticks: [0, 0.5, 1] });

  // world: every zero-shot site, overflow vs rainfall
  (() => {
    const svg = q("#worldchart"), rows = W19.sites.filter(r => r.g !== "season only").sort((a, b) => a.ov - b.ov);
    const x0 = 250, x1 = 860, top = 60, rh = 28, hi = 2.5, X = v => x0 + Math.min(v, hi) / hi * (x1 - x0), n = rows.length, g = el("g", { class: "gl" }, svg);
    svg.setAttribute("viewBox", `0 0 900 ${top + n * rh + 40}`);
    el("rect", { x: X(0), y: top - 8, width: X(1) - X(0), height: n * rh + 8, fill: SOIL, opacity: 0.07 }, svg);
    el("text", { x: X(1) - 6, y: top + n * rh + 34, "text-anchor": "end", class: "vl", fill: SOIL }, svg, "less than a month off");
    [0, 0.5, 1, 1.5, 2, 2.5].forEach(t => {
      el("line", { x1: X(t), x2: X(t), y1: top - 8, y2: top + n * rh }, g);
      el("text", { x: X(t), y: top + n * rh + 18, "text-anchor": "middle", class: "ax" }, svg, Math.round(t * 30.4) + " days");
    });
    el("circle", { cx: x0, cy: 24, r: 7, fill: SOIL }, svg); el("text", { x: x0 + 14, y: 29, class: "lbm" }, svg, "soil model");
    el("rect", { x: x0 + 140, y: 18, width: 12, height: 12, rx: 2, fill: RAIN }, svg); el("text", { x: x0 + 160, y: 29, class: "lbm" }, svg, "rain only");
    el("rect", { x: x0 + 260, y: 18, width: 36, height: 13, rx: 3, fill: "#C21F3A" }, svg); el("text", { x: x0 + 278, y: 28.5, "text-anchor": "middle", style: "font:700 9px var(--sans);fill:#fff" }, svg, "NEW");
    el("text", { x: x0 + 304, y: 29, class: "lbm" }, svg, "surprise test place");
    rows.forEach((r, i) => {
      const y = top + i * rh + rh / 2, row = el("g", {}, svg), win = r.ov < r.rn;
      el("title", {}, row, `${r.s}, ${r.c}. Worst month really: ${r.pkm}. Soil model ${Math.round(r.ov * 30.4)} days off, rain ${Math.round(r.rn * 30.4)} days off. Source: ${r.src}`);
      el("text", { x: x0 - 14, y: y + 4, "text-anchor": "end", class: "lb" }, row, r.s);
      if (r.g === "new") { el("rect", { x: 8, y: y - 7, width: 34, height: 14, rx: 3, fill: "#C21F3A" }, row); el("text", { x: 25, y: y + 3.5, "text-anchor": "middle", style: "font:700 9px var(--sans);fill:#fff" }, row, "NEW"); }
      el("line", { x1: X(r.ov), x2: X(r.rn), y1: y, y2: y, stroke: win ? "#D9C2AA" : "#C9D6E6", "stroke-width": 4 }, row);
      el("rect", { x: X(r.rn) - 6, y: y - 6, width: 12, height: 12, rx: 2, fill: RAIN, "data-pop": "" }, row);
      el("circle", { cx: X(r.ov), cy: y, r: 7, fill: SOIL, "data-pop": "" }, row);
    });
  })();

  // dumbbell: soil vs rain vs rain + 1 month
  (() => {
    const svg = q("#dumb"), x0 = 240, x1 = 870, top = 64, rh = 29, X = v => x0 + v / 3.2 * (x1 - x0), g = el("g", { class: "gl" }, svg), n = D.tim.length;
    [0, 0.5, 1, 1.5, 2, 2.5, 3].forEach(t => {
      el("line", { x1: X(t), x2: X(t), y1: top - 8, y2: top + n * rh }, g);
      el("text", { x: X(t), y: top + n * rh + 22, "text-anchor": "middle", class: "ax" }, svg, t + " mo");
    });
    const mk = (t, x, y, c, p) => {
      if (t === "c") return el("circle", { cx: x, cy: y, r: 7.5, fill: c, "data-pop": "" }, p);
      if (t === "s") return el("rect", { x: x - 6.5, y: y - 6.5, width: 13, height: 13, rx: 2, fill: c, "data-pop": "" }, p);
      const k = el("g", { stroke: c, "stroke-width": 2.4, "stroke-linecap": "round", "data-pop": "" }, p);
      el("line", { x1: x - 5, y1: y - 5, x2: x + 5, y2: y + 5 }, k); el("line", { x1: x - 5, y1: y + 5, x2: x + 5, y2: y - 5 }, k); return k;
    };
    [["soil bucket", SOIL, "c"], ["rainfall", RAIN, "s"], ["rainfall + 1 month", MUTE, "x"]].forEach((l, i) => {
      const lx = x0 + i * 180; mk(l[2], lx, 26, l[1], svg); el("text", { x: lx + 15, y: 30, class: "lbm" }, svg, l[0]);
    });
    D.tim.forEach((r, i) => {
      const y = top + i * rh + rh / 2, row = el("g", {}, svg);
      el("title", {}, row, `${r.s}: soil ${r.soil}, rain ${r.rain}, rain + 1 month ${r.lag} months off`);
      el("text", { x: x0 - 14, y: y + 4, "text-anchor": "end", class: "lb" }, row, r.s);
      el("line", { x1: X(r.soil), x2: X(r.rain), y1: y, y2: y, stroke: "#E2DED7", "stroke-width": 3 }, row);
      mk("x", X(r.lag), y, MUTE, row); mk("s", X(r.rain), y, RAIN, row); mk("c", X(r.soil), y, SOIL, row);
    });
    const nt = D.tim.filter(r => r.g === "tw").length, sy = top + nt * rh;
    el("line", { x1: 16, x2: x1, y1: sy, y2: sy, stroke: INK, "stroke-width": 1, "stroke-dasharray": "3 4", opacity: 0.4 }, svg);
    el("text", { x: 16, y: top + 10, class: "vl", fill: "#D0243F" }, svg, "TAIWAN");
    el("text", { x: 16, y: sy + 20, class: "vl", fill: "#2B6CB0" }, svg, "ZERO-SHOT");
  })();

  // West Africa prediction strip
  (() => {
    const svg = q("#wa"), x0 = 200, x1 = 880, top = 64, rh = 27, lo = 10, hi = 52, X = w => x0 + (w - lo) / (hi - lo) * (x1 - x0), n = D.wa.length, g = el("g", { class: "gl" }, svg);
    el("rect", { x: X(34), y: top - 8, width: X(37) - X(34), height: n * rh + 8, fill: "#D0243F", opacity: 0.12 }, svg);
    el("text", { x: X(35.5), y: top + n * rh + 42, "text-anchor": "middle", class: "vl", fill: "#D0243F" }, svg, "predicted: wk 34–37");
    [10, 20, 30, 40, 50].forEach(t => {
      el("line", { x1: X(t), x2: X(t), y1: top - 8, y2: top + n * rh }, g);
      el("text", { x: X(t), y: top + n * rh + 22, "text-anchor": "middle", class: "ax" }, svg, "wk " + t);
    });
    el("rect", { x: x0, y: 20, width: 28, height: 12, rx: 6, fill: SOIL, opacity: 0.3 }, svg); el("text", { x: x0 + 36, y: 31, class: "lbm" }, svg, "soil saturated");
    el("circle", { cx: x0 + 176, cy: 26, r: 6.5, fill: SOIL }, svg); el("text", { x: x0 + 189, y: 31, class: "lbm" }, svg, "soil peak");
    el("rect", { x: x0 + 286, y: 20, width: 12, height: 12, rx: 2, fill: RAIN }, svg); el("text", { x: x0 + 305, y: 31, class: "lbm" }, svg, "rain peak");
    D.wa.forEach((r, i) => {
      const y = top + i * rh + rh / 2, row = el("g", {}, svg);
      el("title", {}, row, `${r.s}: soil peak week ${r.pk}, rain peak week ${r.rk}, saturated weeks ${r.a}–${r.b}`);
      el("text", { x: x0 - 14, y: y + 4, "text-anchor": "end", class: "lb" }, row, r.s);
      el("rect", { x: X(r.a), y: y - 6.5, width: X(r.b) - X(r.a), height: 13, rx: 6.5, fill: SOIL, opacity: 0.3, "data-grow": "" }, row);
      el("rect", { x: X(r.rk) - 5.5, y: y - 5.5, width: 11, height: 11, rx: 2, fill: RAIN, "data-pop": "" }, row);
      el("circle", { cx: X(r.pk), cy: y, r: 6.5, fill: SOIL, "data-pop": "" }, row);
    });
    el("text", { x: 16, y: top + 10, class: "vl", fill: "#6B6B6B" }, svg, "↑ NORTH");
    el("text", { x: 16, y: top + n * rh - 4, class: "vl", fill: "#6B6B6B" }, svg, "↓ COAST");
  })();
}
