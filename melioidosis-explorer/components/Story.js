"use client";
import { useEffect, useRef } from "react";
import D from "@/lib/data.json";
import { initStory } from "@/lib/motion";

/* deterministic cloud blobs: [left %, bottom %, width vw, height vw, opacity] */
const BACK = [[-8, 18, 40, 16, .8], [22, 14, 36, 14, .7], [55, 16, 42, 15, .8], [80, 12, 34, 14, .75], [5, 30, 26, 10, .5], [70, 30, 28, 10, .5]];
const FRONT = [[-10, -6, 44, 22, 1], [18, -10, 40, 22, 1], [44, -8, 42, 22, 1], [70, -10, 44, 22, 1], [-4, 4, 30, 14, .95], [32, 2, 34, 15, .95], [62, 4, 30, 14, .95], [86, 2, 28, 14, .9]];

const STEPS = [
  ["01", "Waits in the soil.", "10 to 30 cm down, for years.", "soil"],
  ["02", "Rain soaks the ground.", "When soil fills up, the bacteria rise.", "drop"],
  ["03", "It gets in.", "A small cut, storm spray, or water.", "enter"],
  ["04", "It hides in your cells.", "Escaping the immune system and many antibiotics.", "cell"],
  ["05", "You get sick.", "1 to 3 weeks later. Often mistaken for TB.", "fever"],
];

const HISTORY = [
  ["1911", "First described", "Whitmore and Krishnaswami find a glanders-like disease in Rangoon, Burma."],
  ["1921", "Named", "Stanton and Fletcher call it melioidosis, Greek for “like a distemper of asses”."],
  ["1966", "The Vietnam time bomb", "Infections appear years after soldiers return home. 343 US cases, 1967–73."],
  ["1992", "Renamed", "The bacterium gets its current name, Burkholderia pseudomallei."],
  ["2005", "Typhoon Haitang", "40 cases in southern Taiwan in the weeks after the July storm.", 1],
  ["2016", "Counted worldwide", "First global estimate: 165,000 cases and 89,000 deaths a year."],
  ["2022", "Found in the US", "Detected in soil on the Mississippi Gulf Coast."],
  ["2025", "West Africa", "31 children with melioidosis reported from Koutiala, Mali.", 1],
];

const ROWS = [
  { w: "Cases", img: "/img/agar.jpg", n: "925", nl: "Taiwan cases, 2012–2025",
    t: <><b>Real case counts.</b> Taiwan by week and by onset date, Singapore by week, and every published African case we could find.</>,
    src: [["Taiwan CDC", "https://nidss.cdc.gov.tw/"], ["Singapore MOH", "https://data.gov.sg/datasets/d_ca168b2cb763640d72c4600a68f9909e/view"]] },
  { w: "Weather", img: "/img/typhoon_wide.jpg", n: "67", nl: "sites, daily, 2002–2025",
    t: <><b>Daily rain and temperature</b> for every site, turned into 185 features per week.</>,
    src: [["NASA POWER", "https://power.larc.nasa.gov/"]] },
  { w: "Soil", img: "/img/rice.jpg", n: "150 mm", nl: "the soil bucket we built",
    t: <><b>How wet the ground is.</b> Our own soil bucket, checked against ERA5-Land and NASA soil wetness, plus clay and sand from SoilGrids.</>,
    src: [["ERA5-Land", "https://open-meteo.com/"], ["SoilGrids", "https://soilgrids.org/"]] },
  { w: "Papers", img: "/img/micrograph.jpg", n: "35", nl: "case series checked",
    t: <><b>Published case series</b> from 9 countries for testing, and 39 African soil and blood surveys.</>,
    src: [["Europe PMC", "https://europepmc.org/"], ["Melioidosis in Africa", "https://doi.org/10.3390/tropicalmed3020062"]] },
];

const GROUPS = [
  ["train", "Taiwan, where we train", "#D99A2B", 10],
  ["zs", "Zero-shot test sites", "#3AA8DE"],
  ["afcase", "African case reports", "#E8326F"],
  ["env", "African soil and blood surveys", "#13A88F"],
  ["pred", "West African predictions", "#F4F4F1"],
];

const AUC = [
  [0.826, "#3AA8DE", "Eight models, all regions together", "This is the number most papers would publish."],
  [0.812, "#E8326F", "Shuffle the cases", "We scrambled which weeks had cases. A real weather model should fall to 0.5. It barely moved."],
  [0.817, "#E8326F", "Delete the weather", "One number per region and no weather at all. Almost the same score. It had learned the region, not the climate."],
  [0.662, "#D99A2B", "A simple calendar", "How often each region had a case in each week of past years. No machine learning, and nothing beat it."],
  [0.643, "#3AA8DE", "Rank weeks inside one region", "The honest test. The models drop below the calendar."],
  [0.606, "#3AA8DE", "The 2024–25 methods", "V-REx, the best domain-generalisation method. Better in the worst region, still below the calendar."],
  [0.481, "#FF6A3D", "Move to a new region", "Trained elsewhere, tested on Central Taiwan. Worse than a coin flip."],
];

const ML1 = ["Logistic regression", "Elastic net", "SVM", "Random forest", "Gradient boosting", "XGBoost", "LightGBM", "MLP"];
const ML2 = ["ERM", "GroupDRO", "IRMv1", "V-REx", "Soil bucket", "ERM", "GroupDRO", "IRMv1", "V-REx", "Soil bucket"];

const Arrow = props => (<svg viewBox="0 0 40 40" aria-hidden="true" {...props}><path d="M5 20h28M22 8l12 12-12 12" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>);

function Icon({ name }) {
  const s = { fill: "none", stroke: "currentColor", strokeWidth: 2.4, strokeLinecap: "round", strokeLinejoin: "round" };
  if (name === "soil") return (<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M4 16h40M4 26h40M4 36h40" {...s} opacity=".35" /><rect x="17" y="29" width="14" height="6" rx="3" {...s} /></svg>);
  if (name === "drop") return (<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 5c8 10 12 16 12 22a12 12 0 0 1-24 0c0-6 4-12 12-22z" {...s} /><path d="M24 38V26m-5 5 5-5 5 5" {...s} /></svg>);
  if (name === "enter") return (<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 12h16M9 18h20M4 24h12" {...s} /><path d="M6 38c8 0 10-7 18-7s9 5 18 5" {...s} /></svg>);
  if (name === "cell") return (<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="19" {...s} /><circle cx="24" cy="24" r="6" {...s} /><rect x="9" y="13" width="9" height="4" rx="2" {...s} /><rect x="30" y="31" width="9" height="4" rx="2" {...s} /></svg>);
  return (<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="19" y="4" width="10" height="27" rx="5" {...s} /><circle cx="24" cy="35" r="8" {...s} /><path d="M24 16v19" {...s} /></svg>);
}

/* isometric block of soil with rice on top and bacteria in the deep layer */
function SoilBlock() {
  const L = (a, b) => `40,${150 + a} 260,${260 + a} 260,${260 + b} 40,${150 + b}`;
  const R = (a, b) => `260,${260 + a} 480,${150 + a} 480,${150 + b} 260,${260 + b}`;
  const sprouts = [];
  for (let i = 1; i < 9; i++) for (let j = 1; j < 9; j++) {
    const x = 260 + (i - j) * 24, y = 40 + (i + j) * 12;
    sprouts.push(<path key={`${i}-${j}`} d={`M${x} ${y} l-4 -14 M${x} ${y} l0 -17 M${x} ${y} l5 -13`} stroke="#3F8F3A" strokeWidth="2" strokeLinecap="round" />);
  }
  const bugs = [[95, 360, 26], [150, 395, 26], [205, 420, 26], [320, 410, -26], [385, 380, -26], [440, 352, -26], [120, 412, 26], [410, 428, -26]];
  return (
    <svg className="block" viewBox="0 0 520 540" aria-hidden="true">
      <defs>
        <linearGradient id="topg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7DBB5A" /><stop offset="1" stopColor="#4E9A45" /></linearGradient>
        <linearGradient id="wat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#58B8E6" stopOpacity=".55" /><stop offset="1" stopColor="#2F7FB8" stopOpacity=".7" /></linearGradient>
      </defs>
      {/* left face layers */}
      <polygon points={L(0, 40)} fill="#5B4430" /><polygon points={L(40, 130)} fill="#7A5A3A" /><polygon points={L(130, 260)} fill="#A07A50" />
      {/* right face layers (lighter, the lit side) */}
      <polygon points={R(0, 40)} fill="#6E543A" /><polygon points={R(40, 130)} fill="#94704A" /><polygon points={R(130, 260)} fill="#BC9564" />
      {/* water table in the deep layer */}
      <polygon points={L(150, 260)} fill="url(#wat)" /><polygon points={R(150, 260)} fill="url(#wat)" />
      {bugs.map(([x, y, a], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${a})`}>
          <rect x="-11" y="-4" width="22" height="8" rx="4" fill="#E8326F" opacity=".55" /><circle cx="-6.5" cy="0" r="2.6" fill="#E8326F" /><circle cx="6.5" cy="0" r="2.6" fill="#E8326F" />
        </g>
      ))}
      {/* top face */}
      <polygon points="260,40 480,150 260,260 40,150" fill="url(#topg)" />
      <g>{sprouts}</g>
      <polyline points="40,150 260,260 480,150" fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="1.5" />
      <line x1="260" y1="260" x2="260" y2="520" stroke="rgba(255,255,255,.18)" strokeWidth="1.5" />
    </svg>
  );
}

function Chevron({ i, img }) {
  return (
    <svg viewBox="0 0 300 300" aria-hidden="true" style={{ opacity: 1 - i * 0.28 }}>
      <defs><clipPath id={`cv${i}`}><polygon points="40,20 170,20 280,150 170,280 40,280 150,150" /></clipPath></defs>
      <image href={img} x="-60" y="-10" width="420" height="320" preserveAspectRatio="xMidYMid slice" clipPath={`url(#cv${i})`} />
    </svg>
  );
}

const clouds = (list, cls) => (
  <div className={`clouds ${cls}`}>
    {list.map(([l, b, w, h, o], i) => <div className="cloud" key={i} style={{ left: `${l}%`, bottom: `${b}%`, width: `${w}vw`, height: `${h}vw`, opacity: o }} />)}
  </div>
);

export default function Story() {
  const root = useRef(null);
  useEffect(() => initStory(root.current, D), []);
  return (
    <div ref={root}>
      <div className="progress" aria-hidden="true" />
      <nav className="nav" aria-label="Sections">
        <a className="mark" href="#top"><i aria-hidden="true" />Melioidosis</a>
        <div className="links"><a href="#disease">Disease</a><a href="#history">History</a><a href="#data">Data</a><a href="#models">Models</a><a href="#results">Results</a></div>
        <a className="cta" href="#verdict">Our findings</a>
      </nav>

      {/* HERO */}
      <section className="hero" id="top">
        <div className="pin">
          <div className="copy">
            <h1 className="split">When the Soil Turns Deadly</h1>
            <p><b>A rainy-season killer.</b> And a model that knows when it comes.</p>
            <a className="pill" href="#disease">Start the story <Arrow /></a>
          </div>
          {clouds(BACK, "back")}
          <div className="stage"><SoilBlock /></div>
          {clouds(FRONT, "front")}
          <span className="scrollhint">SCROLL</span>
          <div className="mask">
            <div className="word">MELIOIDOSIS</div>
            <div className="sub">Burkholderia pseudomallei</div>
          </div>
        </div>
      </section>

      {/* EXPANDING PHOTO */}
      <section className="grow">
        <div className="pin">
          <div className="frame"><img src="/img/rice.jpg" alt="Farmers planting rice by hand in flooded paddies" /></div>
          <div className="over"><div className="wrap">
            <p className="eyebrow" style={{ color: "rgba(255,255,255,.75)" }}>Who gets it</p>
            <h2>Rice farmers. Bare feet. Flooded fields.</h2>
            <p>Most infections start with a small cut in wet soil. In heavy storms, people can also breathe it in.</p>
          </div></div>
          <span className="credit">Photo: RahmadHimawan Photography, CC BY-SA 4.0</span>
        </div>
      </section>

      {/* CHEVRONS */}
      <section className="chev" id="disease">
        <div className="wrap">
          <h2 className="split">This isn&apos;t just <span className="g">about rain.</span></h2>
          <div className="row">
            <Chevron i={0} img="/img/typhoon_wide.jpg" /><Chevron i={1} img="/img/rice.jpg" /><Chevron i={2} img="/img/agar.jpg" />
          </div>
          <p>It&apos;s about what rain does to soil. <span className="g">The ground fills up, the bacteria rise, and people fall sick one to three weeks later.</span></p>
        </div>
      </section>

      {/* EXPLAINED */}
      <section className="explained">
        <div className="wrap cols">
          <div className="left">
            <p className="eyebrow">How it infects</p>
            <h2 className="split">Melioidosis, <span className="g">Explained.</span></h2>
            <a className="pill" href="#data">See our data <Arrow /></a>
          </div>
          <ol>
            {STEPS.map(s => (
              <li key={s[0]} className="rv"><b>{s[0]}</b><div><Icon name={s[3]} /><p>{s[1]} <span className="g">{s[2]}</span></p></div></li>
            ))}
          </ol>
        </div>
      </section>

      {/* COLLAGE + NUMBERS */}
      <section className="collage">
        <div className="ph" data-speed="-18" style={{ left: "4%", top: "8%", width: "16vw", height: "20vw" }}><img src="/img/agar.jpg" alt="" /></div>
        <div className="ph" data-speed="12" style={{ right: "6%", top: "4%", width: "20vw", height: "14vw" }}><img src="/img/typhoon_wide.jpg" alt="" /></div>
        <div className="ph" data-speed="22" style={{ left: "10%", bottom: "6%", width: "18vw", height: "12vw" }}><img src="/img/rice.jpg" alt="" /></div>
        <div className="ph" data-speed="-14" style={{ right: "12%", bottom: "10%", width: "13vw", height: "16vw" }}><img src="/img/micrograph.jpg" alt="" /></div>
        <div className="wrap">
          <h2 className="split">Rarely diagnosed. <span className="g">Rarely heard of. Deadly.</span></h2>
          <div className="stats">
            <div className="stat"><span className="v num" data-to="165000" style={{ color: "#E8326F" }}>165,000</span><span className="k">people infected every year</span></div>
            <div className="stat"><span className="v num" data-to="89000">89,000</span><span className="k">deaths every year</span></div>
            <div className="stat"><span className="v num" data-to="40" data-suffix="%">40%</span><span className="k">die in the worst settings, even with treatment</span></div>
            <div className="stat"><span className="v num" style={{ color: "#3AA8DE" }}>0</span><span className="k">spread from person to person</span></div>
          </div>
          <p className="srcnote">Global estimate · Limmathurotsakul et al., Nature Microbiology 2016</p>
        </div>
      </section>

      {/* SIMULATOR */}
      <section className="sim">
        <div className="wrap cols">
          <div>
            <p className="eyebrow">The idea behind our model</p>
            <h2 className="split" style={{ marginTop: 16 }}>Rain isn&apos;t the exposure. <span className="g">Wet soil is.</span></h2>
            <p className="lead">Think of the soil as a 150 mm bucket. Above 80% full, the bacteria come up. Try it.</p>
            <div className="ctrl">
              <div className="seg" role="group" aria-label="Soil before the rain">
                <button type="button" id="dry" aria-pressed="true">Dry soil · June</button>
                <button type="button" id="wet" aria-pressed="false">Wet soil · August</button>
              </div>
              <label htmlFor="rain"><span>Rain this week</span><b id="rainv">90 mm</b></label>
              <input type="range" id="rain" min="0" max="200" step="5" defaultValue="90" />
              <p className="verdict" id="verdict" />
            </div>
          </div>
          <div className="panel">
            <svg viewBox="0 0 560 420" role="img" aria-label="A column of soil filling with water; bacteria rise when it is more than 80 percent full">
              <defs><clipPath id="col"><rect x="70" y="50" width="420" height="330" rx="22" /></clipPath></defs>
              <rect x="70" y="50" width="420" height="330" rx="22" fill="#2B2116" />
              <g clipPath="url(#col)"><rect id="water" x="70" y="380" width="420" height="0" fill="#3AA8DE" opacity=".6" style={{ transition: "y 1s cubic-bezier(.3,.7,.3,1), height 1s cubic-bezier(.3,.7,.3,1)" }} /></g>
              <rect x="70" y="40" width="420" height="12" rx="6" fill="#4E9A45" />
              <line x1="56" x2="504" y1="116" y2="116" stroke="#E8326F" strokeWidth="2.5" strokeDasharray="8 7" />
              <text x="504" y="104" textAnchor="end" className="vl" fill="#E8326F">80% · BACTERIA COME UP</text>
              <g id="bugs" />
              <text x="58" y="56" textAnchor="end" fill="#9DA3A7" fontSize="12">surface</text>
              <text x="58" y="380" textAnchor="end" fill="#9DA3A7" fontSize="12">150 mm</text>
              <text x="280" y="412" textAnchor="middle" fill="#F4F4F1" fontSize="15" fontWeight="600" id="pct">0% full</text>
            </svg>
          </div>
        </div>
      </section>

      {/* HISTORY */}
      <section className="history" id="history">
        <div className="wrap cols">
          <div className="stick">
            <h2 className="split">115 Years, <span className="g">Mostly Ignored.</span></h2>
            <span className="year num"><span>1911</span></span>
            <p className="ylabel">First described</p>
          </div>
          <ol>
            {HISTORY.map((h, i) => (
              <li key={h[0]} data-y={h[0]} data-t={h[1]} className={`${h[3] ? "hl" : ""} ${i === 0 ? "on" : ""}`}>
                <b>{h[0]}</b><div><h3>{h[1]}</h3><p>{h[2]}</p></div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* HOW WE BUILT IT */}
      <section className="built dark" id="data">
        <div className="wrap">
          <div className="head">
            <p className="eyebrow">Our data</p>
            <h2 className="split">How We Built <span className="g">the Model</span></h2>
          </div>
          <div className="rows">
            {ROWS.map((r, i) => (
              <article className="rowc" key={r.w}>
                <div className="lt">
                  <span className="ic">0{i + 1}</span>
                  <p>{r.t}</p>
                  <p className="src">Source: {r.src.map((s, k) => <span key={s[0]}>{k ? " · " : ""}<a href={s[1]} target="_blank" rel="noopener noreferrer">{s[0]}</a></span>)}</p>
                </div>
                <div className="rt">
                  <img src={r.img} alt="" />
                  <div className="stat"><b className="num">{r.n}</b><span>{r.nl}</span></div>
                  <span className="word">{r.w}</span>
                  <Arrow className="arrow" />
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* TESTED BEYOND TAIWAN */}
      <section className="beyond dark">
        <div className="wrap">
          <div className="head">
            <h2 className="split">Tested Beyond <span className="g">Taiwan.</span></h2>
            <p>We froze the soil model in Taiwan, then pointed it at places it had never seen. No local data, no tuning. That is a zero-shot test.</p>
          </div>
          <div className="tiles">
            <div className="tile rv"><img src="/img/typhoon_wide.jpg" alt="" /><b className="num">4</b><h3>Taiwan counties</h3><p>Checked again with onset dates, 2003–2019</p></div>
            <div className="tile rv"><img src="/img/rice.jpg" alt="" /><b className="num">15</b><h3>Sites in 9 countries</h3><p>India, Thailand, Australia, Malaysia, China and more</p></div>
            <div className="tile solid rv" style={{ background: "#E8326F" }}><b className="num">16</b><h3>African cases</h3><p>Every one we could find with a known month</p></div>
            <div className="tile solid rv" style={{ background: "#13A88F" }}><b className="num">18</b><h3>West African predictions</h3><p>Where no case records exist yet</p></div>
          </div>
        </div>
      </section>

      {/* GLOBE */}
      <section className="globe dark">
        <div className="wrap cols">
          <canvas id="globe" aria-label="Spinning globe with every site in the study" role="img" />
          <div>
            <p className="eyebrow">Every site</p>
            <h2 className="split" style={{ marginTop: 14 }}>One country to train. <span className="g">Fifteen to test. Africa to predict.</span></h2>
            <div className="chips">
              {GROUPS.map(g => (
                <button className="chip" type="button" aria-pressed="true" data-g={g[0]} key={g[0]}>
                  <i style={g[0] === "pred" ? { border: "2px solid #F4F4F1" } : { background: g[2] }} />{g[1]}
                  <span>{g[3] ?? D.pts.filter(p => p.t === g[0]).length}</span>
                </button>
              ))}
            </div>
            <p className="hint">Drag the globe to spin it</p>
          </div>
        </div>
      </section>

      {/* MODELS */}
      <section className="models" id="models">
        <div className="wrap head">
          <div><p className="eyebrow" style={{ marginBottom: 16 }}>Our models</p><h2 className="split">12 Machine-Learning Models. <span className="g">1 Physics Model.</span></h2></div>
          <p>Classic models, tree ensembles, a neural network and four 2024–25 domain-generalisation methods. Every one tested on years it had never seen.</p>
        </div>
        <div className="marquee" aria-hidden="true">{[...ML1, ...ML1].map((m, i) => <span key={i} className={i % 2 ? "o" : ""}>{m}</span>)}</div>
        <div className="marquee rev" aria-hidden="true">{[...ML2, ...ML2].map((m, i) => <span key={i} className={m === "Soil bucket" ? "p" : i % 2 ? "" : "o"}>{m}</span>)}</div>
      </section>

      {/* AUC SCROLLY */}
      <section className="auc dark">
        <div className="wrap cols">
          <div className="stick">
            <p className="tag" id="auctag" style={{ color: "#3AA8DE" }}>Eight models, all regions together</p>
            <div className="bignum" id="aucnum">.826</div>
            <div className="meter"><div className="fill" id="aucfill" /><div className="coin" /></div>
            <div className="scale"><span>0.4</span><span>0.5 · coin flip</span><span>0.6</span><span>0.7</span><span>0.8</span><span>0.9</span></div>
            <p className="eyebrow">AUC in Taiwan · then we tried to break it</p>
          </div>
          <div className="steps">
            {AUC.map((a, i) => (
              <div className="step" key={i} data-v={a[0]} data-c={a[1]} data-t={a[2]}>
                <b>Test {i + 1} of 7</b><h3>{a[2]}</h3><p>{a[3]}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* RESULTS */}
      <section className="results" id="results">
        <div className="wrap">
          <div className="head">
            <div><p className="eyebrow" style={{ marginBottom: 16 }}>Results</p><h2 className="split">What Held Up, <span className="g">and What Didn&apos;t.</span></h2></div>
            <p>The soil model has no fitted parameters, so there is nothing for it to memorise. Here is how it did.</p>
          </div>
          <div className="rgrid">
            <div className="rcard rv"><p className="eyebrow">Taiwan</p><h3>Soil finds the case peak 2× closer than rainfall</h3><svg id="timing" viewBox="0 0 460 230" role="img" aria-label="Weeks off the real case peak: rainfall 6.07, ERA5-Land soil 3.08, our soil bucket 2.48, NASA soil wetness 1.86" /><p className="note">Weeks off the real case peak. Shorter is better.</p></div>
            <div className="rcard rv"><p className="eyebrow">Africa · zero-shot</p><h3>African cases fall in wet-soil months</h3><svg id="africa" viewBox="0 0 460 230" role="img" aria-label="How wet the month of each African case was: random month 0.50, rainfall 0.62, soil 0.68" /><p className="note">16 cases with a known month. p = 0.003 for soil, 0.03 for rain.</p></div>
            <div className="rcard wide rv"><p className="eyebrow">15 sites · 9 countries · no local data</p><h3>Outside Taiwan, soil and rainfall both land within about a month</h3><div className="scroll"><svg id="dumb" viewBox="0 0 900 650" role="img" aria-label="Error in months for the predicted case peak at 4 Taiwan counties and 15 zero-shot sites" /></div><p className="note">Mean error: soil 1.05 months · rainfall 0.88 · rainfall +1 month 0.81. Soil wins 7 of 15. The difference is not significant (p = 0.56).</p></div>
            <div className="rcard wide rv"><p className="eyebrow">Prediction · 18 West African sites</p><h3>The West African season should peak in weeks 34–37, and get shorter going north</h3><div className="scroll"><svg id="wa" viewBox="0 0 900 580" role="img" aria-label="Predicted soil saturation peak and saturated weeks for 18 West African sites, north to south" /></div><p className="note">Saturated window: 17 weeks at Bobo-Dioulasso, 5 weeks at Kano. Rainfall peaks about 3 weeks earlier than soil.</p></div>
          </div>
        </div>
      </section>

      {/* CTA + VERDICT */}
      <section className="cta-s" id="verdict">
        <img src="/img/typhoon.jpg" alt="" />
        <div className="wrap">
          <h2 className="split">Know the Season. <span className="g">Save the Patient.</span></h2>
          <div className="btns"><a className="pill lt" href="#results">See the results <Arrow /></a><a className="pill" style={{ border: "1px solid rgba(255,255,255,.4)" }} href="#top">Back to top</a></div>
          <div className="vgrid">
            <div className="rv"><span className="t" style={{ color: "#13A88F" }}>Worked</span><h3>Soil timing</h3><p>No fitted parameters. It finds the season in Taiwan and matches the months of African cases.</p></div>
            <div className="rv"><span className="t" style={{ color: "#E8326F" }}>Didn&apos;t work</span><h3>Machine learning</h3><p>It learned which region it was in, not the weather. In a new region it scores below a coin flip.</p></div>
            <div className="rv"><span className="t" style={{ color: "#3AA8DE" }}>Next</span><h3>31 cases from Mali</h3><p>Monthly dates from Koutiala would test the West Africa prediction directly.</p></div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="dark">
        <div className="wrap">
          <div className="top">
            <div className="team"><h4>Team</h4><p>Richard Hans<br />Timothy Jonathan Immanuel<br />Nunung Nurul Qomariyah</p><span>BINUS University · Computational Biology · 2026</span></div>
            <div><h4>Sources</h4><ul>
              <li><a href="https://nidss.cdc.gov.tw/" target="_blank" rel="noopener noreferrer">Taiwan CDC · NIDSS</a></li>
              <li><a href="https://power.larc.nasa.gov/" target="_blank" rel="noopener noreferrer">NASA POWER</a></li>
              <li><a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">ERA5-Land via Open-Meteo</a></li>
              <li><a href="https://soilgrids.org/" target="_blank" rel="noopener noreferrer">SoilGrids 2.0</a></li>
              <li><a href="https://data.gov.sg/datasets/d_ca168b2cb763640d72c4600a68f9909e/view" target="_blank" rel="noopener noreferrer">Singapore MOH</a></li>
              <li><a href="https://wwwnc.cdc.gov/eid/article/30/4/23-0693_article" target="_blank" rel="noopener noreferrer">History · Emerg Infect Dis 2024</a></li>
            </ul></div>
            <div><h4>Images</h4><ul>
              <li>Typhoon Haitang · NASA, public domain</li>
              <li>Rice planting · RahmadHimawan Photography, CC BY-SA 4.0</li>
              <li>Colonies on blood agar · CDC, public domain</li>
              <li>Colony close-up · public domain</li>
              <li>All via Wikimedia Commons</li>
            </ul></div>
          </div>
          <div className="wm" aria-hidden="true">MELIOIDOSIS</div>
        </div>
      </footer>
    </div>
  );
}
