"use client";
import { useState } from "react";
import W19 from "@/lib/sites19.json";
import WORLD from "@/lib/world.json";

const More = ({ children, label = "More detail" }) => (
  <details className="more"><summary>{label}</summary><div className="body">{children}</div></details>);

const S = Object.fromEntries(W19.summary.map(r => [r.readout, r]));
const NEW = W19.sites.filter(r => r.g === "new");


const DAYS = m => Math.round(m * 30.4);
const MAIN = W19.sites.filter(r => r.g !== "season only");
const tone = r => r.ov <= 0.5 ? "#7A4A1E" : r.ov <= 1 ? "#B5803F" : "#9A9A9A";

function WorldMap() {
  const [sel, setSel] = useState(MAIN.find(r => r.s === "Thailand, children"));
  const [tx, ty] = W19.taiwan;
  const arc = ([x, y]) => { const mx = (x + tx) / 2, my = Math.min(y, ty) - Math.abs(x - tx) * 0.22 - 8; return `M${tx},${ty} Q${mx},${my} ${x},${y}`; };
  const isWA = sel && sel.wa;
  return (
    <div className="wmap">
      <div className="wm-svg">
        <svg viewBox="240 138 715 210" role="img" aria-label="World map: the model was built in Taiwan and tested at 19 places in Asia, Australia, the Pacific and the Americas, plus a forecast for West Africa">
          <path d={WORLD.land} className="land" />
          <path d={WORLD.borders} className="bord" />
          <line x1="235" x2="955" y1={250 - 175.478 * 0.4077} y2={250 - 175.478 * 0.4077} className="trop" />
          <line x1="235" x2="955" y1={250 + 175.478 * 0.4077} y2={250 + 175.478 * 0.4077} className="trop" />
          <text x="240" y={250 - 175.478 * 0.4077 - 4} className="tropt">Tropic of Cancer</text>
          <text x="240" y={250 + 175.478 * 0.4077 + 11} className="tropt">Tropic of Capricorn</text>
          {MAIN.map(r => <path key={"a" + r.s} d={arc(r.xy)} className={`arc ${sel?.s === r.s ? "on" : ""}`} />)}
          <ellipse cx="478" cy="211" rx="26" ry="11" className={`wazone ${isWA ? "on" : ""}`} onClick={() => setSel({ wa: true })} />
          <text x="478" y="232" textAnchor="middle" className="wat" onClick={() => setSel({ wa: true })}>West Africa: next test</text>
          {W19.wa.map(w => <circle key={w.s} cx={w.xy[0]} cy={w.xy[1]} r="1.6" className="wadot" />)}
          {MAIN.map(r => (
            <g key={r.s} className={`pin ${sel?.s === r.s ? "on" : ""}`} onClick={() => setSel(r)} onMouseEnter={() => setSel(r)}>
              <circle cx={r.xy[0]} cy={r.xy[1]} r="9" className="hit" />
              <circle cx={r.xy[0]} cy={r.xy[1]} r={r.g === "new" ? 6 : 5.2} fill={tone(r)} stroke={r.g === "new" ? "#C21F3A" : "#fff"} strokeWidth={r.g === "new" ? 1.6 : 0.9} />
            </g>))}
          {[["ASIA", 700, 160], ["AUSTRALIA", 845, 300], ["AMERICAS", 300, 200], ["AFRICA", 520, 270]].map(([t, x, y]) => <text key={t} x={x} y={y} className="cont">{t}</text>)}
          <g className="origin">
            <circle cx={tx} cy={ty} r="6" />
            <text x={tx + 9} y={ty - 6}>Taiwan</text>
            <text x={tx + 9} y={ty + 3} className="sub">built here</text>
          </g>
        </svg>
        <div className="wm-leg">
          <b className="lt">Dot colour = how close our guess was:</b>
          <span><i style={{ background: "#7A4A1E" }} />very close (2 weeks)</span>
          <span><i style={{ background: "#B5803F" }} />close (1 month)</span>
          <span><i style={{ background: "#9A9A9A" }} />missed</span>
          <span><i className="ring" />surprise test place</span>
          <span className="hint">Tap any dot to see that place</span>
        </div>
      </div>
      <div className="wm-card">
        {isWA ? (<>
          <div><span className="k">Forecast · not tested yet</span>
          <h3>West Africa</h3>
          <p className="c">Mali, Burkina Faso, Niger, Nigeria, Ghana, Côte d&apos;Ivoire · 13 places</p></div>
          <div><p className="lbl">Predicted worst time</p><p className="big">Late August</p></div>
          <div><p>The model says the worst weeks inland are <b>weeks 33 to 36</b>, mid-August to early September. No African country publishes cases by month yet, so this is a prediction waiting for data.</p>
          <p className="src">31 children were reported in Koutiala, Mali. Their months would test it.</p></div>
        </>) : sel && (<>
          <div><span className="k">{sel.g === "new" ? "Surprise test place" : "Test place"} · {sel.c}</span>
          <h3>{sel.s}</h3>
          <p className="c">{sel.n ? `${sel.n.toLocaleString()} patients` : "patients not counted"} · {sel.ev === "monthly counts" ? "counted by month" : `paper says “${sel.st}”`}</p>
</div>
          <div><p className="lbl">Worst month in real life</p>
          <p className="big">{["January","February","March","April","May","June","July","August","September","October","November","December"][Math.round(sel.pk - 1) % 12]}</p>
</div>
          <div><p className="lbl">How far off was each guess?</p>
          {[["Soil model", sel.ov, "#9A6230"], ["Rain only", sel.rn, "#2B6CB0"]].map(([l, v, c]) => (
            <div className="bar" key={l}><span>{l}</span><div><i style={{ width: `${Math.min(100, DAYS(v) / 75 * 100)}%`, background: c }} /></div><b style={{ color: c }}>{DAYS(v)} days</b></div>))}
          <p className="verdict">{sel.ov < sel.rn ? `Soil model was ${DAYS(sel.rn - sel.ov)} days closer.` : `Rain was ${DAYS(sel.ov - sel.rn)} days closer here.`}</p>
          {sel.url && <p className="src">Source: <a href={sel.url} target="_blank" rel="noopener noreferrer">{sel.src.replace(/^doi:/, "")}</a></p>}</div>
        </>)}
      </div>
    </div>);
}

export function SiteTable() {
  const groups = [["original", "Tested first (15)"], ["new", "Added after the method was fixed (4)"], ["season only", "Only a wet-season share is published (5, sensitivity check)"]];
  return (
    <div className="scroll">
      <table className="sites">
        <thead><tr><th>Site</th><th>Evidence</th><th>Real peak</th><th className="n">Overflow</th><th className="n">Rain</th><th className="n">Wetness</th><th>Source</th></tr></thead>
        {groups.map(([g, label]) => (
          <tbody key={g}>
            <tr className="grp"><td colSpan={7}>{label}</td></tr>
            {W19.sites.filter(r => r.g === g).map(r => (
              <tr key={r.s}>
                <td><b>{r.s}</b><br /><span className="c">{r.c}{r.n ? ` · n=${r.n.toLocaleString()}` : ""}</span></td>
                <td>{r.ev === "monthly counts" ? "monthly counts" : `“${r.st}”`}</td>
                <td>{r.pkm}</td>
                <td className={`n ${r.ov < r.rn ? "win" : ""}`}>{r.ov.toFixed(2)}</td>
                <td className={`n ${r.rn < r.ov ? "winr" : ""}`}>{r.rn.toFixed(2)}</td>
                <td className="n">{r.wt.toFixed(2)}</td>
                <td>{r.url ? <a href={r.url} target="_blank" rel="noopener noreferrer">{r.src.replace(/^doi:/, "")}</a> : r.src}</td>
              </tr>))}
          </tbody>))}
      </table>
    </div>);
}

const WIN = MAIN.filter(r => r.ov < r.rn), LOSE = MAIN.filter(r => r.ov >= r.rn);
const short = n => n.replace(", India", "").replace(", Vietnam", "").replace(", Qld", "").replace(", NT", "").replace(", Sabah", "").replace("Far North Queensland", "N. Queensland").replace("Thailand, children", "Thailand");

function Darts() {
  const R = d => d * 4.2;                                     // px per day
  return (
    <svg viewBox="0 0 320 320" className="dart" role="img" aria-label="Dartboard: the bullseye is the real worst week. The soil model lands 19 days away on average, rain 26 days away">
      {[28, 21, 14, 7].map((d, i) => <circle key={d} cx="160" cy="160" r={R(d) + 20} fill={["#F4F2EE", "#ECE7DE", "#E2DACC", "#D6CBB8"][i]} stroke="#fff" strokeWidth="2" />)}
      <circle cx="160" cy="160" r="20" fill="#C21F3A" />
      <text x="160" y="165" textAnchor="middle" className="bull">real</text>
      {[7, 14, 21, 28].map(d => <text key={d} x="160" y={160 - R(d) - 22} textAnchor="middle" className="ring">{d / 7} wk</text>)}
      <g transform={`rotate(-35 160 160)`}><line x1="160" y1="160" x2={160 + R(19) + 20} y2="160" stroke="#9A6230" strokeWidth="3" strokeDasharray="3 4" />
        <circle cx={160 + R(19) + 20} cy="160" r="12" fill="#9A6230" stroke="#fff" strokeWidth="3" /></g>
      <g transform={`rotate(150 160 160)`}><line x1="160" y1="160" x2={160 + R(26) + 20} y2="160" stroke="#2B6CB0" strokeWidth="3" strokeDasharray="3 4" />
        <rect x={160 + R(26) + 8} y="148" width="24" height="24" rx="5" fill="#2B6CB0" stroke="#fff" strokeWidth="3" /></g>
    </svg>);
}

export default function World() {
  return (
    <>
      <section className="afr world" id="world">
        <div className="head">
          <span className="kick">Tested around the world</span>
          <h2>We built it in Taiwan. Then we tested it in 19 other places.</h2>
          <p>The question is simple: <b>which month do people get sick the most?</b> The model never saw a single patient from these places. It only saw their weather.</p>
        </div>
        <WorldMap />

        <div className="wstory">
          <div className="wrow">
            <Darts />
            <div className="wtxt">
              <span className="kick">Think of it like darts</span>
              <h3>The bullseye is the real worst month</h3>
              <p>Each model throws a dart: its guess. The closer to the middle, the better.</p>
              <div className="legend2"><span><i className="c s" />Soil model: <b>19 days</b> away on average</span><span><i className="c r" />Rain only: <b>26 days</b> away</span></div>
              <p className="punch">The soil model lands about <b>a week closer</b>.</p>
            </div>
          </div>

          <div className="tally">
            <h3>Place by place: whose dart was closer?</h3>
            <div className="bins">
              <div className="bin s"><div className="bn"><b>{WIN.length}</b><span>places<br />soil wins</span></div><div className="chipz">{WIN.map(r => <span key={r.s} className={r.g === "new" ? "nw" : ""}>{short(r.s)}</span>)}</div></div>
              <div className="bin r"><div className="bn"><b>{LOSE.length}</b><span>places<br />rain wins</span></div><div className="chipz">{LOSE.map(r => <span key={r.s}>{short(r.s)}</span>)}</div></div>
            </div>
            <p className="note">Rain wins mostly in northern Australia, where people get sick <b>during</b> big storms.</p>
          </div>

          <div className="wrow two">
            <div className="board">
              <span className="kick light">The surprise test</span>
              <h3>4 new places, never checked before</h3>
              <div className="score"><span>SOIL</span><b>4</b><i>–</i><b>0</b><span>RAIN</span></div>
              {NEW.map(r => (
                <div className="match" key={r.s}><span className="nm">{short(r.s)}</span>
                  <span className="w">{Math.round(r.ov * 30.4)} days</span><span className="vs">vs</span><span className="l">{Math.round(r.rn * 30.4)} days</span></div>))}
            </div>
            <div className="luck">
              <span className="kick">Could it be luck?</span>
              <h3>About 1 chance in 160</h3>
              <svg viewBox="0 0 400 168" className="coins">
                {[...Array(160)].map((_, i) => <circle key={i} cx={12 + (i % 20) * 19.6} cy={12 + Math.floor(i / 20) * 20} r="7.5" fill={i === 77 ? "#C21F3A" : "#E8D9A8"} stroke={i === 77 ? "#161616" : "#CDB977"} strokeWidth={i === 77 ? 2.5 : 1} />)}
              </svg>
              <p>If soil and rain were equally good, a win this big would happen by luck only once in 160 tries: the red coin.</p>
            </div>
          </div>
        </div>

        <div className="sowhat2 wide">
          <span className="lab">So what?</span>
          <p>A model built in Taiwan, that <b>never saw a patient</b> from these 19 places, guessed the worst month better than rain. So it can be used where there are <b>no records at all</b>. For West Africa it says: <b>watch out in late August.</b></p>
        </div>

        <details className="more allnum">
          <summary>See every number</summary>
          <div className="body">
            <div className="cbox"><p className="fh">How many days off was each guess?</p>
              <svg id="worldchart" viewBox="0 0 900 640" role="img" aria-label="Peak-month error for 19 zero-shot sites" /></div>
            <div className="cbox"><p className="fh">We tried 4 soil signals. This is how each one did.</p>
              <svg id="readouts" viewBox="0 0 460 240" role="img" aria-label="Mean days off for each signal" /></div>
            <p className="fd">For scientists: exact paired test p = {S.overflow.p_vs_rain.toFixed(3)}; corrected for trying 4 signals, p = {S.overflow.p_x4_readouts.toFixed(3)}. Five places that only report &ldquo;the rainy season&rdquo; were left out; with them, 21 vs 23 days.</p>
          </div>
        </details>
      </section>

      <section className="afr" id="search">
        <div className="head">
          <span className="kick">How we found them</span>
          <h2>We searched every melioidosis paper we could reach</h2>
          <p>Only numbers written in text or tables count. We never read a value off someone else&apos;s chart.</p>
        </div>
        <div className="wrap2">
          <div className="funnel">
            <div className="f"><b>5,193</b><span>melioidosis papers in Europe PMC, every abstract scanned for a peak month</span></div>
            <div className="f"><b>1,620</b><span>open-access papers about seasons, rain or epidemiology</span></div>
            <div className="f"><b>379</b><span>full texts downloaded; every table and sentence searched</span></div>
            <div className="f"><b>53</b><span>candidate tables or sentences, each read by hand</span></div>
            <div className="f zero"><b>4</b><span>new sites that passed the rule: Thailand, Bangladesh, Bhopal, New Caledonia</span></div>
          </div>
          <div className="cbox">
            <p className="fh">Why so few?</p>
            <p className="fd" style={{ fontSize: 15, lineHeight: 1.5 }}>Almost every study shows its seasons only as a bar chart. Most candidates were sites we already had, animals, a single outbreak, or a share of cases in &ldquo;the wet season&rdquo; rather than a peak.</p>
            <More label="Every decision">
              <ul className="dec">
                <li><b>Accepted</b> New Caledonia, 13 cases, &ldquo;most cases February&ndash;April&rdquo;</li>
                <li><b>Accepted</b> Thailand, 5,044 children, &ldquo;highest July&ndash;September&rdquo;</li>
                <li><b>Accepted</b> Bangladesh, 51 cases, June&ndash;September; Bhopal, 7 cases, July&ndash;October</li>
                <li><i>Already had</i> Madurai, Nakhon Phanom, Hainan, Townsville</li>
                <li><i>Rejected</i> Sarawak children: 11 cases over two years, no clear peak</li>
                <li><i>Rejected</i> Thai national Report 506: two peaks, January and August</li>
                <li><i>Rejected</i> Hong Kong 2022: a single outbreak, not a season</li>
                <li><i>Rejected</i> Thai zoo animals and Australian pets: not human cases</li>
                <li><i>Not available</i> Australia&apos;s national notifications: dashboard only, no monthly download</li>
              </ul>
            </More>
            <p className="fd" style={{ marginTop: 12, marginBottom: 0 }}>The next real gain needs data from people, not papers: monthly counts from the Koutiala series in Mali and Thailand&apos;s national surveillance.</p>
          </div>
        </div>
      </section>
    </>);
}
