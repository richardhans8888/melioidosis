/* "Why did we do it this way?" - the three roads, who walked them before, and where our checks come from. */

const P = {
  map: ["Global map of melioidosis, 2016", "https://www.nature.com/articles/nmicrobiol20158"],
  maxent: ["Southeast Asia soil map, 2025", "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11741614/"],
  thai: ["Thailand monthly model, 2024", "https://mdpi.com/1660-4601/21/5/614"],
  currie: ["Heavy rain in Darwin, 2003", "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3034332/"],
  tsv: ["Townsville climate, 2023", "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10287989/"],
  laos: ["Laos & Cambodia rain, 2018", "https://pmc.ncbi.nlm.nih.gov/articles/PMC6076299/"],
  kaestli: ["Bacteria in wet soil, 2009", "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC2617783/"],
  typhoon: ["Taiwan typhoon outbreak, 2007", "https://pmc.ncbi.nlm.nih.gov/articles/PMC2792857/"],
  neg: ["Negative controls, 2010", "https://pmc.ncbi.nlm.nih.gov/articles/PMC3053408/"],
  ploton: ["Test on new places, 2020", "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7486894/"],
};
const Chip = ({ k }) => <a className="chip" href={P[k][1]} target="_blank" rel="noopener noreferrer">{P[k][0]} ↗</a>;

const IconRobot = () => (
  <svg viewBox="0 0 80 80"><circle cx="40" cy="12" r="5" fill="#FFD166" /><line x1="40" y1="16" x2="40" y2="24" stroke="#5B9BE0" strokeWidth="4" />
    <rect x="12" y="24" width="56" height="42" rx="14" fill="#5B9BE0" /><rect x="20" y="32" width="40" height="22" rx="8" fill="#14243A" />
    <circle cx="31" cy="43" r="4.5" fill="#9FF0FF" /><circle cx="49" cy="43" r="4.5" fill="#9FF0FF" /></svg>);
const IconRain = () => (
  <svg viewBox="0 0 80 80"><path d="M18 46 Q6 46 6 34 Q6 22 20 22 Q24 8 40 8 Q56 8 60 22 Q74 22 74 34 Q74 46 62 46 Z" fill="#9FC3EE" />
    {[22, 36, 50, 64].map(x => <line key={x} x1={x} y1="54" x2={x - 6} y2="70" stroke="#2B6CB0" strokeWidth="5" strokeLinecap="round" />)}</svg>);
const IconSoil = () => (
  <svg viewBox="0 0 80 80"><rect x="6" y="18" width="68" height="8" fill="#5E8F3E" /><rect x="6" y="26" width="68" height="46" rx="4" fill="#8C6239" />
    <rect x="6" y="46" width="68" height="26" rx="4" fill="#2B6CB0" opacity=".6" /><line x1="2" y1="36" x2="78" y2="36" stroke="#C21F3A" strokeWidth="2.5" strokeDasharray="5 4" />
    {[[20, 56], [44, 62], [60, 52], [30, 40]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="5" ry="2.6" fill="#C21F3A" />)}</svg>);

/* small result pictures */
const g = (w, c, sd = 5) => Math.exp(-((w - c) ** 2) / (2 * sd * sd));
const curve = (c, sd, h = 60, y0 = 92) => [...Array(53)].map((_, w) => `${w ? "L" : "M"}${10 + w * 5.2},${y0 - h * g(w, c, sd)}`).join(" ");
const Season = ({ c, col, gap, lab }) => (
  <svg viewBox="0 0 300 130" className="mini">
    <line x1="10" x2="286" y1="92" y2="92" stroke="#DEDBD5" />
    {["Jan", "Apr", "Jul", "Oct"].map((m, i) => <text key={m} x={10 + i * 13 * 5.2} y="108" className="mx">{m}</text>)}
    <path d={curve(32, 4.5) + " L286,92 L10,92 Z"} fill="#C21F3A" opacity=".12" />
    <path d={curve(32, 4.5)} stroke="#C21F3A" strokeWidth="3" fill="none" />
    <path d={curve(c, 5.5)} stroke={col} strokeWidth="3" fill="none" strokeDasharray="0" />
    <line x1={10 + c * 5.2} x2={10 + 32 * 5.2} y1="24" y2="24" stroke="#161616" strokeWidth="2" markerEnd="url(#ah)" markerStart="url(#ah)" />
    <text x={10 + (c + 32) / 2 * 5.2} y="16" textAnchor="middle" className="gapt" fill={col}>{gap}</text>
    <text x="12" y="126" className="mx"><tspan fill="#C21F3A">━ sick people</tspan>  <tspan fill={col}>━ {lab}</tspan></text>
  </svg>);
const Score = () => (
  <svg viewBox="0 0 300 130" className="mini">
    {[["Taiwan cities it studied", 83, "#5B9BE0", 22], ["A city it never saw", 48, "#FF6B7F", 66]].map(([l, v, c, y]) => (
      <g key={l}>
        <text x="10" y={y - 6} className="mx">{l}</text>
        <rect x="10" y={y} width="270" height="22" rx="11" fill="#EEE" />
        <rect x="10" y={y} width={270 * v / 100} height="22" rx="11" fill={c} />
        <text x={16 + 270 * v / 100} y={y + 16} className="gapt" fill={c}>{v}</text>
      </g>))}
    <line x1={10 + 135} x2={10 + 135} y1="10" y2="96" stroke="#161616" strokeWidth="2" strokeDasharray="4 3" />
    <circle cx={145} cy="108" r="11" fill="#FFD166" stroke="#161616" strokeWidth="2" /><text x="145" y="112" textAnchor="middle" className="coin">50</text>
    <text x="162" y="112" className="mx">= flip a coin</text>
  </svg>);

const ROADS = [
  { cls: "ml", icon: <IconRobot />, n: "1", t: "Machine learning", ask: "Let a computer find the pattern.", pic: <Score />,
    chips: ["map", "maxent", "thai"], res: "✗ Memorised cities", tone: "bad" },
  { cls: "rain", icon: <IconRain />, n: "2", t: "Follow the rain", ask: "Sickness comes with the rainy season.", pic: <Season c={26} col="#2B6CB0" gap="6 weeks too early" lab="rain" />,
    chips: ["currie", "tsv", "laos"], res: "~ Close, but too early", tone: "mid" },
  { cls: "soil", icon: <IconSoil />, n: "3", t: "Wet soil model", ask: "Full, flooded soil brings the bacteria up.", pic: <Season c={29.5} col="#9A6230" gap="2.5 weeks" lab="soil model" />,
    chips: ["kaestli", "typhoon"], res: "✓ Our choice", tone: "good" },
];

export default function Why() {
  return (
    <section className="why" id="why">
      <svg width="0" height="0" style={{ position: "absolute" }}><defs><marker id="ah" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#161616" /></marker></defs></svg>
      <div className="head">
        <span className="kick">Why we did it this way</span>
        <h2>Three roads. We tried all three.</h2>
        <p>Scientists took each road before us. Tap a book to read their paper.</p>
      </div>
      <div className="journey" aria-hidden="true">
        {ROADS.map((r, i) => (
          <div className={`stop ${r.cls}`} key={r.n}><span className="dot">{r.n}</span>{i < 2 && <span className="dash" />}</div>))}
        <span className="flag">⚑</span>
      </div>
      <div className="roads">
        {ROADS.map(r => (
          <div className={`road ${r.cls}`} key={r.n}>
            <div className="top"><div className="ic">{r.icon}</div><div><h3>{r.t}</h3><p className="ask">{r.ask}</p></div></div>
            <div className="pic">{r.pic}</div>
            <div className={`res ${r.tone}`}>{r.res}</div>
            <div className="shelf">{r.chips.map(k => (
              <a key={k} className="book" href={P[k][1]} target="_blank" rel="noopener noreferrer" title={P[k][0]}>
                <span className="yr">{P[k][0].match(/\d{4}/)[0]}</span><span className="bt">{P[k][0].replace(/,? \d{4}/, "")}</span>
              </a>))}</div>
          </div>))}
      </div>
      <div className="checks">
        <div className="ct">
          <span className="kick">Where our checks come from</span>
          <h3>Borrowed from other sciences</h3>
        </div>
        <a className="cb" href={P.neg[1]} target="_blank" rel="noopener noreferrer">
          <svg viewBox="0 0 120 70" className="cic">
            {[[14, 20], [34, 50], [54, 20], [74, 50], [94, 20]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="7" fill="#FF6B7F" />)}
            <path d="M10 62 C40 40 80 80 110 58" stroke="#161616" strokeWidth="2.5" fill="none" markerEnd="url(#ah)" />
          </svg>
          <div><b>Mix up the answers</b><span>If the score stays high, the model wasn&apos;t really reading the weather.</span><em>Disease detectives · 2010 ↗</em></div>
        </a>
        <a className="cb" href={P.ploton[1]} target="_blank" rel="noopener noreferrer">
          <svg viewBox="0 0 120 70" className="cic">
            <path d="M8 46 Q20 20 44 28 Q60 8 80 24 Q104 18 112 44 Q90 62 60 56 Q30 66 8 46 Z" fill="#E6E1D6" />
            <path d="M84 8 C74 8 70 16 70 22 C70 32 84 44 84 44 C84 44 98 32 98 22 C98 16 94 8 84 8 Z" fill="#C21F3A" />
            <text x="84" y="27" textAnchor="middle" fill="#fff" style={{ font: "800 14px var(--sans)" }}>?</text>
          </svg>
          <div><b>Test on a new place</b><span>Maps that look great at home often fail somewhere new. Africa is somewhere new.</span><em>Ecologists · 2020 ↗</em></div>
        </a>
      </div>
    </section>);
}
