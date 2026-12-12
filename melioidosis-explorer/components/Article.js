"use client";
import World, { SiteTable } from "@/components/World";
import { useEffect, useRef } from "react";
import D from "@/lib/data.json";
import TW from "@/lib/taiwan_weekly.json";
import WORLD from "@/lib/world.json";
import { initArticle } from "@/lib/article";
import Pipeline from "./Pipeline";
import AucIllo from "./AucIllo";
import Why from "./Why";
import Africa from "./Africa";

const DATASETS = [
  { g: "Case data — when people actually got sick", note: "what we test against",
    rows: [
      ["Taiwan CDC · NIDSS", "nidss.cdc.gov.tw", "Confirmed cases by week and region. Melioidosis is notifiable in Taiwan, so this is a complete count, not a sample.", ["925", "cases"], "https://nidss.cdc.gov.tw/", "2003–2026"],
      ["Taiwan CDC open data", "od.cdc.gov.tw · disease 025", "The same cases dated by when people first fell ill, down to township, with a local-or-imported flag.", ["575", "local cases"], "https://od.cdc.gov.tw/eic/Weekly_Age_County_Gender_025.csv", "2003–2019"],
      ["Singapore MOH", "data.gov.sg", "Weekly notifications from the national infectious disease bulletin.", ["475", "cases"], "https://data.gov.sg/datasets/d_ca168b2cb763640d72c4600a68f9909e/view", "2012–2022"],
      ["Published monthly counts", "Europe PMC", "Monthly case tables we could read directly: Udupi, Madurai, Ha Tinh and Panama.", ["220", "cases"], "https://europepmc.org/", "2007–2023"],
      ["Published seasonal peaks", "35 case series", "Papers that state a peak month or a wet-season percentage but print no table: Darwin, Townsville, Nakhon Phanom, Hainan, Odisha and others.", ["35", "sites"], null, "1989–2024"],
      ["African case reports", "25 countries", "Every published African case we could find. Only 16 state a month of illness, and none of those is in West Africa.", ["82", "cases"], "https://doi.org/10.3390/tropicalmed3020062", "1973–2025"],
    ] },
  { g: "Weather — all the model is allowed to see", note: "the only input to the soil model",
    rows: [
      ["NASA POWER", "power.larc.nasa.gov", "Daily rainfall, mean, maximum and minimum temperature, humidity and wind, on a half-degree global grid.", ["67", "sites"], "https://power.larc.nasa.gov/", "2002–2025"],
    ] },
  { g: "Soil — used only to check our own model", note: "never fed into the predictions",
    rows: [
      ["ERA5-Land via Open-Meteo", "open-meteo.com", "Modelled soil moisture at four depths, to see whether our simple bucket agrees with a full land-surface model.", ["14", "sites"], "https://open-meteo.com/", "2002–2025"],
      ["NASA POWER soil wetness", "surface, root zone, profile", "A second, independent soil-moisture product for the same check.", ["14", "sites"], "https://power.larc.nasa.gov/", "2002–2025"],
      ["SoilGrids 2.0", "soilgrids.org", "Clay, sand and organic carbon at each site, to show how different West African soil is from Taiwanese soil.", ["14", "sites"], "https://soilgrids.org/", "static"],
      ["African soil and blood surveys", "39 study sites", "Where the bacterium has actually been found in African soil, water, pigs and people.", ["39", "records"], "https://doi.org/10.3201/eid2905.221138", "2012–2022"],
    ] },
  { g: "Everything else", note: "maps, photos and the burden figure",
    rows: [
      ["Natural Earth", "via world-atlas", "Coastlines and country borders for every map on this page.", ["3", "scales"], "https://www.naturalearthdata.com/", "public domain"],
      ["Limmathurotsakul et al.", "Nature Microbiology", "The global burden estimate: about 165,000 cases and 89,000 deaths a year.", ["1", "paper"], "https://doi.org/10.1038/nmicrobiol.2015.8", "2016"],
      ["Photographs", "NASA · CDC · Wikimedia", "Typhoon Krathon, the Kaohsiung flood, and laboratory images of the bacterium. Credits are in the footer.", ["6", "images"], "https://commons.wikimedia.org/", "2005–2024"],
    ] },
];

/* a short headline by default; the numbers and caveats open on click */
const More = ({ children, label = "More detail" }) => (
  <details className="more"><summary>{label}</summary><div className="body">{children}</div></details>
);

const SoWhat = ({ title, points, dark }) => (
  <section className={`sowhat${dark ? " dk" : ""}`}>
    <div className="inner">
      <p className="lab">So what?</p>
      <h2>{title}</h2>
      <div className="pts">
        {points.map((p, i) => (
          <div className="pt" key={i}><span className="big">{p[0]}</span><p dangerouslySetInnerHTML={{ __html: p[1] }} /></div>
        ))}
      </div>
    </div>
  </section>
);

/* ---------- the disease, drawn ---------- */
function Illustration() {
  const rain = [];
  for (let i = 0; i < 70; i++) { const x = (i * 173) % 1200, y = (i * 97) % 240; rain.push(<line key={i} x1={x} y1={y} x2={x - 8} y2={y + 26} />); }
  const bugs = [];
  for (let i = 0; i < 16; i++) { const x = 70 + i * 66 + (i % 3) * 9, y = 600 + (i % 4) * 18, a = (i % 5) * 18 - 36;
    bugs.push(<g key={i} style={{ transitionDelay: `${(i % 6) * 70}ms` }}><g transform={`translate(${x} ${y}) rotate(${a})`}><rect x="-16" y="-6" width="32" height="12" rx="6" fill="#D0243F" opacity=".55" /><circle cx="-9" r="3.8" fill="#D0243F" /><circle cx="9" r="3.8" fill="#D0243F" /></g></g>); }
  return (
    <svg id="illo" className="fill illo" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Cross-section of soil showing bacteria deep underground, rising when rain fills the soil, entering a person through a cut, and hiding inside cells">
      <defs><clipPath id="soilclip"><rect x="0" y="304" width="1200" height="396" /></clipPath><clipPath id="magclip"><circle cx="930" cy="470" r="150" /></clipPath></defs>
      <g id="illorain" className="g" style={{ opacity: 0 }} stroke="#2B6CB0" strokeWidth="2.4" strokeLinecap="round" opacity=".7">{rain}</g>
      <rect x="0" y="304" width="1200" height="136" fill="#8C6239" />
      <rect x="0" y="440" width="1200" height="120" fill="#A07548" />
      <rect x="0" y="560" width="1200" height="140" fill="#B68A5A" />
      <g clipPath="url(#soilclip)"><rect id="water" x="0" y="700" width="1200" height="0" fill="#3B82C4" opacity=".32" style={{ transition: "y 1.4s cubic-bezier(.3,.7,.3,1), height 1.4s cubic-bezier(.3,.7,.3,1)" }} /></g>
      <rect x="0" y="290" width="1200" height="16" fill="#5E8F3E" />
      <g className="bugs" id="bugs">{bugs}</g>
      <g id="lbl0" className="g">
        <text className="lbl" x="60" y="560" fill="#fff" style={{ fill: "#fff" }}>The bacteria wait here</text>
        <text className="lbl2" x="60" y="586" style={{ fill: "rgba(255,255,255,.85)" }}>10–30 cm down, for years</text>
      </g>
      <g id="lbl1" className="g" style={{ opacity: 0 }}>
        <text className="lbl" x="60" y="380" style={{ fill: "#fff" }}>Soaked soil lifts them up</text>
      </g>
      <g id="person" className="g" style={{ opacity: 0 }}>
        <path d="M640 40 L700 40 L708 270 L742 282 L742 298 L640 298 Z" fill="#3A3A3A" />
        <path d="M676 250 l14 10" stroke="#D0243F" strokeWidth="5" strokeLinecap="round" />
        <circle cx="683" cy="255" r="16" fill="none" stroke="#D0243F" strokeWidth="2.5" />
        <text className="lbl" x="560" y="200" textAnchor="end">A small cut</text>
        <text className="lbl2" x="560" y="224" textAnchor="end">or breathing storm spray</text>
        <path d="M566 205 L650 248" stroke="#161616" strokeWidth="1.5" />
      </g>
      <g id="cell" className="g" style={{ opacity: 0 }}>
        <line x1="700" y1="270" x2="820" y2="370" stroke="#161616" strokeWidth="1.5" strokeDasharray="5 5" />
        <circle cx="930" cy="470" r="152" fill="#fff" stroke="#161616" strokeWidth="3" />
        <g clipPath="url(#magclip)">
          <circle cx="930" cy="470" r="150" fill="#FBEDEF" />
          <circle cx="930" cy="470" r="96" fill="#F6D4DA" stroke="#C98A95" strokeWidth="3" />
          <circle cx="940" cy="460" r="30" fill="#E4A8B2" />
          {[[880, 430, 20], [985, 520, -30], [900, 520, 60], [975, 410, 10]].map(([x, y, a], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${a})`}><rect x="-14" y="-5" width="28" height="10" rx="5" fill="#D0243F" opacity=".6" /><circle cx="-8" r="3.4" fill="#D0243F" /><circle cx="8" r="3.4" fill="#D0243F" /></g>)}
        </g>
        <text className="lbl" x="930" y="660" textAnchor="middle" style={{ fill: "#fff" }}>Hiding inside a cell</text>
      </g>
      <g id="sick" className="g" style={{ opacity: 0 }}>
        <rect x="380" y="70" width="440" height="140" rx="4" fill="#161616" />
        <text x="600" y="128" textAnchor="middle" style={{ font: "800 40px var(--sans)", fill: "#fff" }}>1–3 weeks later</text>
        <text x="600" y="170" textAnchor="middle" style={{ font: "500 18px var(--sans)", fill: "#E6A3AE" }}>Pneumonia · abscesses · sepsis</text>
        <text x="600" y="196" textAnchor="middle" style={{ font: "500 15px var(--sans)", fill: "#BDBDBD" }}>Up to 4 in 10 die, even with treatment</text>
      </g>
    </svg>
  );
}

export default function Article() {
  const root = useRef(null);
  useEffect(() => initArticle(root.current, D, TW, WORLD), []);
  return (
    <div ref={root}>
      <header className="topbar" id="topbar">
        <span className="t"><i aria-hidden="true" />The Rain-Season Killer</span>
        <nav><a href="#where">Where</a><a href="#africa">Africa</a><a href="#how">How</a><a href="#when">When</a><a href="#models">Models</a><a href="#tests">Tests</a><a href="#world">World</a></nav>
        <span className="bar" id="readbar" />
      </header>

      <section className="hero">
        <img src="/img/krathon.jpg" alt="Satellite image of Typhoon Krathon over the sea next to Taiwan" />
        <div className="inner"><div className="wide">
          <p className="label">Climate · Disease · Machine learning</p>
          <h1>The rain-season killer</h1>
          <p className="deck">A soil bacterium follows the monsoon. Can a model built in Taiwan tell West Africa when it is coming?</p>
        </div></div>
        <p className="hcap">Typhoon Krathon nears Taiwan, Oct. 3, 2024, the year Taiwan recorded 122 melioidosis cases. NASA</p>
        <span className="cue" aria-hidden="true">SCROLL<span /></span>
      </section>

      <div className="intro">
        <p>In 2005, a typhoon hit southern Taiwan. Within weeks, 40 people had the same rare disease.</p>
        <p>By Richard Hans, Timothy Jonathan Immanuel and Nunung Nurul Qomariyah · BINUS University</p>
      </div>

      {/* MAP: WHERE */}
      <section className="scene" id="where">
        <div className="stage">
          <svg id="mapA" className="map" viewBox="0 0 960 500" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Map that zooms from the tropics to Taiwan, showing melioidosis cases by region" />
          <div className="inset" id="insetYears"><p className="fh">Cases in Taiwan per year</p><svg id="years" viewBox="0 0 520 250" role="img" aria-label="Cases per year in Taiwan, 2003 to 2025, with spikes of 75 in 2005 and 122 in 2024" /></div>
        </div>
        <div className="cards">
          <div className="card" data-s="0">Melioidosis lives in <b>wet tropical soil</b> across the tropics.
            <More>It is caused by <i>Burkholderia pseudomallei</i> and is endemic from South Asia to northern Australia, with growing reports from Africa and the Americas. A 2016 model put the global burden at about 165,000 cases and 89,000 deaths a year, most of them never counted. Each dot is a site in our study.</More>
          </div>
          <div className="card" data-s="1">We started in <b>Taiwan</b>, which has counted every case since 2003.
            <More>Melioidosis is notifiable there, so the Taiwan CDC records each confirmed case with its week and region: <b>875 cases through 2025</b>, and 50 more so far in 2026. We also use a second file dated by when people first fell ill, down to township level, covering 2003–2019.</More>
          </div>
          <div className="card" data-s="2"><b>Seven in ten</b> cases come from one region in the south.
            <More>Kaoping, around Kaohsiung and Pingtung, has 615 of the 875 cases. Southern has 126 and Central 88; the three northern regions have 58 between them. That imbalance is what later lets a model score well simply by recognising which region it is looking at.</More>
          </div>
          <div className="card" data-s="3">Storm years stand out: <b>75 cases in 2005</b>, <b>122 in 2024</b>.
            <More>2005 was the year of Typhoon Haitang, after which 40 cases were reported in southern Taiwan within weeks. 2024 is the highest year on record. Years with no major storm sit between 19 and 46 cases.</More>
          </div>
        </div>
      </section>

      <figure className="bleed" style={{ marginTop: 0 }}>
        <div className="ph"><img data-par src="/img/flood.jpg" alt="Brown floodwater fills a street in Kaohsiung, with cars submerged" /></div>
        <figcaption className="cap">Kaohsiung after Typhoon Fanapi, 2010.<span className="cr">Endruw from Kaohsiung / CC BY 2.0</span></figcaption>
      </figure>

      {/* HOW IT INFECTS */}
      <section className="scene right" id="how">
        <div className="stage"><Illustration /></div>
        <div className="cards">
          <div className="card" data-s="0">The bacterium lives in the soil and can wait there for years.
            <More><i>Burkholderia pseudomallei</i> is a Gram-negative soil bacterium, usually found 10–30 cm down. It survives long dry spells and needs no host at all, which is why outbreaks follow the weather rather than people.</More>
          </div>
          <div className="card" data-s="1">Heavy rain <b>fills the soil</b> and carries the bacteria upward.
            <More>Water moving down through saturated ground brings bacteria toward the surface and into standing water. This is the step our model represents: not how much rain fell, but how full the soil became.</More>
          </div>
          <div className="card" data-s="2">People catch it from the ground, not from each other.
            <More>Three routes: a cut or bare foot in wet soil, which is the commonest; breathing in spray during storms, which rises after typhoons; and drinking contaminated water. Person-to-person spread is essentially unreported, so the usual epidemic models do not apply.</More>
          </div>
          <div className="card" data-s="3">Inside the body it <b>hides in cells</b>.
            <More>It escapes into the cell interior, where antibodies cannot reach it, and resists many common antibiotics. Treatment takes weeks of intravenous drugs followed by months of oral therapy, and relapse is common.</More>
          </div>
          <div className="card" data-s="4">About <b>165,000 people</b> are infected each year. About <b>89,000 die</b>.
            <More>Case fatality runs from 10% to 40% even where treatment is good. It is frequently mistaken for tuberculosis or ordinary pneumonia, so knowing when the season starts changes what a doctor suspects. Source: Limmathurotsakul et al., <i>Nature Microbiology</i>, 2016.</More>
          </div>
        </div>
      </section>

      {/* WHEN: scrub through a year */}
      <section className="scene season center" id="when" style={{ height: "420vh" }}>
        <div className="stage">
          <span className="month" id="month">JAN</span>
          <div className="box">
            <p className="ctitle">Kaoping, an average year</p>
            <p className="csub">Scroll to move through the year. 2003–2025, each line scaled to its own peak.</p>
            <svg id="season-chart" viewBox="0 0 1000 440" role="img" aria-label="Average year in Kaoping: rainfall peaks in mid-June, the soil stays full through summer, and cases peak in early August" />
          </div>
        </div>
      </section>

      <SoWhat
        title="Rain peaks in June. Cases peak in August. The soil explains the gap."
        points={[
          ["8 weeks", "An alert built on rainfall would warn <b>two months early</b>, in the middle of the plum rains, when nobody is getting sick yet."],
          ["Stock, not flow", "Rain is a flow; soil is a store. June rain soaks into dry ground and does nothing. By August the ground is already full, so the same rain pushes it over the line."],
          ["It travels", "Rainfall-to-case lags in the literature range from days to four months, because every place has different soil. <b>Soil physics is the same everywhere</b>, which is why this model can be carried to a country with no case records."],
        ]}
      />
      <div className="short" style={{ paddingBlock: "36px 26px" }}>
        <h2>See it for yourself</h2>
        <p>Set the soil dry or wet, then add the same rain to each.</p>
      </div>
      <figure className="fig w">
        <div className="sim">
          <div className="ctrl">
            <div className="seg" role="group" aria-label="Soil before the rain">
              <button type="button" id="dry" aria-pressed="true">Dry soil · June</button>
              <button type="button" id="wet" aria-pressed="false">Wet soil · August</button>
            </div>
            <label htmlFor="rain"><span>Rain this week</span><b id="rainv">90 mm</b></label>
            <input type="range" id="rain" min="0" max="200" step="5" defaultValue="90" />
            <p className="verdict" id="verdict" />
          </div>
          <svg viewBox="0 0 560 420" role="img" aria-label="A column of soil filling with water; bacteria rise when it is more than 80 percent full">
            <defs><clipPath id="col"><rect x="70" y="50" width="420" height="330" /></clipPath></defs>
            <rect x="70" y="50" width="420" height="330" fill="#8C6239" />
            <g clipPath="url(#col)"><rect id="simwater" x="70" y="380" width="420" height="0" fill="#2B6CB0" opacity=".55" style={{ transition: "y 1s cubic-bezier(.3,.7,.3,1), height 1s cubic-bezier(.3,.7,.3,1)" }} /></g>
            <rect x="70" y="40" width="420" height="12" fill="#5E8F3E" />
            <line x1="56" x2="504" y1="116" y2="116" stroke="#D0243F" strokeWidth="2.5" strokeDasharray="8 7" />
            <text x="504" y="104" textAnchor="end" className="vl" fill="#D0243F">80% · BACTERIA RISE</text>
            <g id="simbugs" />
            <text x="280" y="408" textAnchor="middle" className="axl" fill="#161616" id="pct">0% full</text>
          </svg>
        </div>
      </figure>

      {/* MODELS */}
      <section className="scene auc dark right" id="models">
        <div className="stage">
          <div className="inner">
            <p className="mini">Step 1: we tried machine learning</p>
            <p className="tag" id="auctag" style={{ color: "#5B9BE0" }}>All models, all regions</p>
            <AucIllo />
          </div>
        </div>
        <div className="cards">
          {[[0.826, "#5B9BE0", "All models, all regions", "We built a computer &ldquo;student&rdquo; and taught it Taiwan&apos;s weather and sick weeks. On the test it scored <b>83 out of 100</b>. Looks smart! But did it really learn about the weather? We ran <b>4 checks</b>.",
             "The 12 are logistic regression, elastic net, SVM, random forest, extra trees, gradient boosting, XGBoost, LightGBM, a neural network, and four 2024–25 domain-generalisation methods. Every one was trained only on earlier years and tested on the next, 14 times over. The best, a random forest, reached 0.826 ± 0.024."],
            [0.812, "#FF6B7F", "Cases shuffled", "<b>Check 1:</b> we mixed up the answers, so the sick weeks no longer match the rain. A student who really learned should now fail. It still got <b>81</b>. Suspicious!",
             "We randomly reassigned the case weeks <b>inside each region</b>, so each region keeps its own overall rate but the link between weather and cases is destroyed. A model genuinely reading weather should collapse to 0.5. It scored 0.812, a loss of just 0.012."],
            [0.817, "#FF6B7F", "Weather deleted", "<b>Check 2:</b> we took the weather away. The robot only knew <b>which city</b> each week came from. Still <b>82</b>. How? The test mixes weeks from all cities. A Kaoping week (sick about 1 week in 3) is almost always riskier than an Eastern week (sick about 1 week in 300). So just answering &ldquo;the Kaoping one&rdquo; wins most rounds, with no weather at all.",
             "We replaced all 185 weather features with each region's historical case rate — six constants. 0.817 against the full model's 0.825, so the entire weather apparatus was worth 0.008. Shifting the weather half a year out of step, swapping in another region's weather, or using climate averages were all nearly harmless too."],
            [0.662, "#E0A43A", "A simple calendar", "<b>Check 3:</b> a kid with just a calendar (&ldquo;people get sick in summer&rdquo;) scored <b>66</b>. Inside one city the robot scored only 64. <b>The calendar wins.</b>",
             "The table holds 312 numbers: how often each region had a case in each week of the year, from training years only. Scored within region it reaches 0.662. The full model reaches 0.643 and a weather-anomalies model 0.611, which is significantly worse (paired bootstrap −0.051, p = 0.001)."],
            [0.481, "#FF6B7F", "A region it never saw", "<b>Check 4:</b> we asked about a city it never studied. <b>48 out of 100</b>. Worse than flipping a coin.",
             "Training on five regions and testing on the sixth costs 0.069 AUC on average and goes the wrong way in 11 of 12 cells. For Central Taiwan the model scored 0.481, 0.487, 0.432 and 0.514 across four splits — worse than guessing. Four modern domain-generalisation methods help but still lose to the calendar."],
            [0.481, "#FF6B7F", "What it really learned", "<b>The verdict:</b> the robot only memorised <b>which city</b> gets sick a lot. It never learned <b>how the weather</b> makes people sick. So we tried a different idea: a simple model of wet soil.",
             "In technical terms: the model learned region identity (each region's base rate), not a weather effect. Every control that removes the weather link leaves the score almost unchanged, and it fails to transfer to an unseen region. That is why the rest of the project uses a mechanistic soil-water model with no fitted parameters."]]
.map((a, i) => (
            <div className="card" key={i} data-v={a[0]} data-c={a[1]} data-t={a[2]}>
              <span dangerouslySetInnerHTML={{ __html: a[3] }} />
              <More>{<span dangerouslySetInnerHTML={{ __html: a[4] }} />}</More>
            </div>))}
        </div>
      </section>

      <Why />

      <SoWhat dark
        title="A computer can get a high score and still learn nothing about the weather."
        points={[
          ["4 checks", "Mix up the answers, delete the weather, race a calendar, test a new city. Each takes a few lines of code and catches a model that is only memorising."],
          ["66 vs 64", "A plain calendar beat the computer inside one city. If you can&apos;t beat a calendar, you haven&apos;t shown the weather matters."],
          ["Not to Africa", "If it fails on the next city over in Taiwan, we can&apos;t trust it on another continent. That is why we built the soil model."],
        ]}
      />

      {/* TESTS: map again */}
      <section className="scene" id="tests">
        <div className="stage">
          <svg id="mapB" className="map" viewBox="0 0 960 500" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Map of the zero-shot tests: 19 sites in Asia and the Americas, 16 African cases, and predictions for West Africa" />
          <div className="mlegend" id="legB" />
          <div className="inset" id="insetAfrica"><p className="fh">How wet was the soil in the month of each case?</p><svg id="africa" viewBox="0 0 460 230" role="img" aria-label="Random month 0.50, rainfall 0.63, soil 0.69" /></div>
        </div>
        <div className="cards">
          <div className="card" data-s="0">The soil model has <b>no fitted parameters</b>, so we sent it abroad.
            <More>Nothing in it was tuned to Taiwanese cases: a 150 mm bucket, an 80% saturation line, and an evaporation formula that needs only temperature. We froze all three and applied it to 19 sites in 11 countries with no local case data at all. In machine learning that is called a zero-shot test.</More>
          </div>
          <div className="card" data-s="1">It guessed the worst month correctly at <b>16 of 19 places</b>, better than rain alone.
            <More><p>The soil model can be read two ways. <b>How wet the soil is</b> misses by 0.89 months on average, no better than rainfall&apos;s 0.87. <b>How much water the soil can no longer hold</b>, the overflow that people actually wade through, misses by only <b>0.61 months</b> and lands within a month at 16 of 19 sites (rainfall: 13). Exact p = 0.006, or 0.026 after correcting for trying four read-outs.</p><p>We picked overflow on the first 15 sites, then tested four new ones blind: Thailand (5,044 children), Bangladesh, Bhopal in India, and New Caledonia. Overflow beat rainfall at all four. Every site is in the section <a href="#world">Tested around the world</a>.</p></More>
          </div>
          <div className="card" data-s="2">Africa has almost no records. We found <b>16 cases</b> with a known month.
            <More>We searched the literature for every published African case: 82 cases from 25 countries, of which only 16 state a month of illness. Most are from Madagascar and the nearby islands. Not one West African case carries a month, which is the gap that makes the forecast below untested.</More>
          </div>
          <div className="card" data-s="3">Those months had <b>wetter soil than usual</b>.
            <More>For each case we ranked how wet that month was at that place in that year. Chance gives 0.50. The cases average <b>0.67 for soil (p = 0.04)</b> and 0.64 for rainfall (p = 0.10, not significant). With only the 13 cases whose site is certain, soil reaches 0.71 (p = 0.02). The soil signal clears the bar, narrowly; the rainfall signal does not. Sixteen cases is a small sample.</More>
          </div>
          <div className="card" data-s="4">For West Africa the model predicts a peak in <b>weeks 33 to 36</b>.
            <More>Inland sites peak between weeks 33.4 and 35.1, from late August to early September. The model also predicts that the season gets much shorter going north: 17 weeks of saturated soil at Bobo-Dioulasso against 5 at Kano. Both predictions use weather only and no African case data.</More>
          </div>
          <div className="card" data-s="5">In 2025, <b>31 children</b> in Koutiala, Mali, were reported. Their months will test it.
            <More>It is the largest confirmed series in West Africa, from an MSF hospital, accrued 2018–2021. The month-by-month breakdown is not in the published record we could read, so the forecast is on the table before the answer is known. One caveat: at Koutiala rain and soil peak in the same week, so Mali can confirm the prediction without telling soil apart from rainfall.</More>
          </div>
        </div>
      </section>


      {/* ===================== DATASETS ===================== */}

      {/* ===================== AFRICA RESULTS ===================== */}
      <Africa />

      <World />

      <section className="datasets" id="data">
        <div className="head">
          <h2>Every dataset we used</h2>
          <p>All of it is public and free. Nothing was bought, and nothing is held back.</p>
        </div>
        <div className="dtab">
          {DATASETS.map(g => (
            <div className="dgrp" key={g.g}>
              <h3>{g.g}<span>{g.note}</span></h3>
              {g.rows.map(r => (
                <div className="drow" key={r[0]}>
                  <div className="nm">{r[4] ? <a href={r[4]} target="_blank" rel="noopener noreferrer">{r[0]}</a> : r[0]}<em>{r[1]}</em></div>
                  <div className="wh">{r[2]}</div>
                  <div className="sz">{r[3][0]}<em>{r[3][1]}</em></div>
                  <div className="yr">{r[5]}</div>
                </div>
              ))}
            </div>
          ))}
        </div>
        <p className="dnote"><b>How to read this.</b> Case data tells us when people actually got sick. Weather data is what the model is allowed to see. Soil data is only used to check our own soil model against something independent. The published series are what we test against in countries with no open data.</p>
      </section>

      {/* ===================== PIPELINE ===================== */}
      <section className="scene pipe center" id="pipeline">
        <div className="stage"><Pipeline /></div>
        <div className="cards">
          <div className="card" data-s="0">We download two things, both free: <b>daily weather</b> from NASA and <b>weekly case counts</b> from Taiwan.</div>
          <div className="card" data-s="1">First they have to share a calendar. Taiwan counts in <b>epidemiological weeks</b>, which start on a Sunday.</div>
          <div className="card" data-s="2">Then the weather goes through the <b>soil bucket</b>, one day at a time, for 24 years.</div>
          <div className="card" data-s="3">We squash each week into <b>28 numbers</b>: rain, heat, how many days the soil was soaked, how much ran off.</div>
          <div className="card" data-s="4">Because infection takes one to three weeks, every number is <b>repeated at each lag</b>, up to seven weeks back. That makes 185 columns.</div>
          <div className="card" data-s="5">Now we attach the answer: did this region have a case that week? <b>7,362 rows</b>, 8% of them a case week.</div>
          <div className="card" data-s="6">Last, the honest part. We <b>train on past years and test on the next one</b>, 14 times. The model never sees the year it is being scored on.</div>
        </div>
      </section>

      <section className="deep">
        <div className="head">
          <h2>Go deeper</h2>
          <p>Everything above in full: the charts, the numbers and the caveats. Open what you want.</p>
        </div>
        <div className="acc">
          <details>
            <summary><span className="n">01</span><span className="t">Every test we ran to break the model</span><span className="k">7 results</span></summary>
            <div className="inner">
              <p>Each bar is the same evaluation with one assumption removed. The first three should have collapsed the score and did not, which is how we know the model was reading region identity rather than weather.</p>
              <svg id="controls" viewBox="0 0 900 380" role="img" aria-label="AUC for each control: pooled 0.826, labels shuffled 0.812, no weather 0.817, seasonal calendar 0.662, within one region 0.643, weather anomalies 0.611, unseen region 0.481" />
              <p>A model that cannot beat a 312-number seasonal lookup table has not demonstrated a climate effect. Ours could not.</p>
            </div>
          </details>
          <details>
            <summary><span className="n">02</span><span className="t">Every site, every number</span><span className="k">24 sites</span></summary>
            <div className="inner">
              <p>Every site, every number. Error is how many months the predicted peak misses the real one; the better of soil overflow and rainfall is in bold. &ldquo;Real peak&rdquo; is computed from monthly counts, or is the centre of the window the paper states. The full code is in notebook 08.</p>
              <SiteTable />
            </div>
          </details>
          <details>
            <summary><span className="n">03</span><span className="t">The 16 African cases, one by one</span><span className="k">p = 0.04</span></summary>
            <div className="inner">
              <p>Each case against the wetness percentile of its month at that site, in that year. A value of 0.5 is what chance would give. The test is a permutation: we ask how often a random month at the same place in the same year would look this wet.</p>
              <svg id="africa2" viewBox="0 0 460 230" role="img" aria-label="Wetness percentile for each African case: mean 0.67 for soil against 0.50 expected by chance" />
              <p>One honest limit: soil wetness predicts <b>when</b> exposure peaks, not <b>where</b> the bacterium lives. In the only African soil survey with months and site counts, the wettest site returned 0 of 300 positive samples while a drier one returned 39 of 200.</p>
            </div>
          </details>
          <details>
            <summary><span className="n">04</span><span className="t">The West Africa forecast in full</span><span className="k">18 sites</span></summary>
            <div className="inner">
              <p>Predicted peak week and the stretch of weeks when the soil is saturated on most days, ordered from north to south.</p>
              <div className="scroll"><svg id="wa" viewBox="0 0 900 580" role="img" aria-label="Predicted soil saturation peak and saturated weeks for 18 West African sites, north to south" /></div>
              <p>Inland sites peak between weeks 33 and 35. The two read-outs agree closely: overflow puts the inland peak at weeks 32&ndash;35 (median 33.7), wetness at 33&ndash;38. Rainfall peaks about three weeks earlier than either. The saturated season also contracts sharply with latitude, which is a second prediction that any two case series from these sites could test.</p>
            </div>
          </details>
          <details>
            <summary><span className="n">05</span><span className="t">Where the data comes from</span><span className="k">7 sources</span></summary>
            <div className="inner">
              <table>
                <thead><tr><th>Source</th><th>What it gives</th><th>Size</th></tr></thead>
                <tbody>
                  <tr><td><a href="https://nidss.cdc.gov.tw/" target="_blank" rel="noopener noreferrer">Taiwan CDC</a></td><td>Cases by week and region, 2003–2026</td><td className="n">925</td></tr>
                  <tr><td>Taiwan CDC open data</td><td>Cases by onset date and township, 2003–2019</td><td className="n">575</td></tr>
                  <tr><td><a href="https://power.larc.nasa.gov/" target="_blank" rel="noopener noreferrer">NASA POWER</a></td><td>Daily rain and temperature, 2002–2025</td><td className="n">67 sites</td></tr>
                  <tr><td><a href="https://data.gov.sg/datasets/d_ca168b2cb763640d72c4600a68f9909e/view" target="_blank" rel="noopener noreferrer">Singapore MOH</a></td><td>Weekly notifications, 2012–2022</td><td className="n">475</td></tr>
                  <tr><td><a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">ERA5-Land</a> · <a href="https://soilgrids.org/" target="_blank" rel="noopener noreferrer">SoilGrids</a></td><td>Soil moisture and soil texture, for checking</td><td className="n">14 sites</td></tr>
                  <tr><td><a href="https://europepmc.org/" target="_blank" rel="noopener noreferrer">Published case series</a></td><td>Monthly counts and African case reports</td><td className="n">117</td></tr>
                  <tr><td><a href="https://europepmc.org/" target="_blank" rel="noopener noreferrer">Europe PMC literature scan</a></td><td>Every melioidosis abstract, 379 full texts</td><td className="n">5,193</td></tr>
                </tbody>
              </table>
              <p>Every number on this page comes from one of these, or from the soil model run on NASA POWER weather. Nothing is estimated from a chart we could not read.</p>
            </div>
          </details>
        </div>
      </section>

      <section className="findings dark">
        <div className="wide">
          <p className="kicker" style={{ color: "#EDEDED" }}>What we found</p>
          <h2 className="sh" style={{ maxWidth: "22ch" }}>The weather models failed. The soil model travels.</h2>
          <div className="grid">
            <div><span className="t" style={{ color: "#6FBF73" }}>Worked</span><h3>Following the soil</h3><p>No fitted parameters. Finds the season in Taiwan and matches the months of African cases.</p></div>
            <div><span className="t" style={{ color: "#FF6B7F" }}>Didn&apos;t work</span><h3>Machine learning on weather</h3><p>Learned the region, not the climate. Below a coin flip in a new region.</p></div>
            <div><span className="t" style={{ color: "#7FB3E8" }}>Next</span><h3>The Koutiala months</h3><p>Monthly dates for the 31 Mali cases would test the prediction directly.</p></div>
          </div>
        </div>
      </section>

      <footer className="col credits">
        <div className="cg">
          <div><h4>Team</h4><ul><li>Richard Hans</li><li>Timothy Jonathan Immanuel</li><li>Nunung Nurul Qomariyah</li></ul></div>
          <div><h4>Data</h4><ul>
            <li><a href="https://nidss.cdc.gov.tw/" target="_blank" rel="noopener noreferrer">Taiwan CDC · NIDSS</a></li>
            <li><a href="https://power.larc.nasa.gov/" target="_blank" rel="noopener noreferrer">NASA POWER</a></li>
            <li><a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">ERA5-Land</a> · <a href="https://soilgrids.org/" target="_blank" rel="noopener noreferrer">SoilGrids</a></li>
            <li><a href="https://data.gov.sg/datasets/d_ca168b2cb763640d72c4600a68f9909e/view" target="_blank" rel="noopener noreferrer">Singapore MOH</a> · published case series</li>
            <li>Burden: Limmathurotsakul et al., Nature Microbiology 2016</li>
          </ul></div>
          <div><h4>Images</h4><ul>
            <li>Typhoon Krathon · NASA</li><li>Kaohsiung flood · Endruw, CC BY 2.0</li><li>Maps · Natural Earth</li>
          </ul></div>
        </div>
        <p style={{ marginTop: 30 }}>BINUS University · Computational Biology · 2026</p>
      </footer>
    </div>
  );
}
