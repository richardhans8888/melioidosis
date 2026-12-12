/* What we found in Africa, for a young reader: people icons, glasses of soil water, three clues. */

const CASES = [ // country, month, how wet the soil was that month at that place (0 = driest month, 1 = wettest)
  ["Gabon", "Jan", 0.58], ["Kenya", "Jul", 0.83], ["Malawi", "Mar", 0.83], ["Mozambique", "Apr", 0.83],
  ["Madagascar", "May", 0.58], ["Madagascar", "Mar", 0.83], ["Madagascar", "Jul", 0.33], ["Madagascar", "May", 0.58],
  ["Madagascar", "Mar", 0.83], ["Mauritius", "Jan", 0.42], ["Seychelles", "Jan", 1.0], ["Mayotte", "Nov", 0.42],
  ["Mayotte", "Mar", 0.92], ["Mayotte", "Jul", 0.33], ["Réunion", "Apr", 0.75], ["Madagascar", "Dec", 0.67]];
const WET = CASES.filter(c => c[2] > 0.5).length;

const Person = ({ x, y, c }) => (
  <g transform={`translate(${x} ${y})`} fill={c}><circle cx="6" cy="4" r="4" /><path d="M0 20 Q0 9 6 9 Q12 9 12 20 Z" /></g>);

const Glass = ({ v, wet }) => (
  <svg viewBox="0 0 60 90" className="glass">
    <defs><clipPath id={`gc${Math.round(v * 100)}${wet}`}><path d="M8 6 L52 6 L46 84 L14 84 Z" /></clipPath></defs>
    <g clipPath={`url(#gc${Math.round(v * 100)}${wet})`}>
      <rect x="0" y="0" width="60" height="90" fill="#F4F2EE" />
      <rect x="0" y={84 - 78 * v} width="60" height={78 * v} fill={wet ? "#2B6CB0" : "#9FC3EE"} />
    </g>
    <line x1="4" x2="56" y1={84 - 39} y2={84 - 39} stroke="#161616" strokeWidth="2" strokeDasharray="4 3" />
    <path d="M8 6 L52 6 L46 84 L14 84 Z" fill="none" stroke="#8A8A8A" strokeWidth="2.5" />
  </svg>);

export default function Africa() {
  return (
    <section className="afr2" id="africa">
      <div className="head">
        <span className="kick">The real goal</span>
        <h2>What we found in Africa</h2>
        <p>Africa has very few records of this disease. So we collected every African patient we could find in published papers.</p>
      </div>

      <div className="people">
        <svg viewBox="0 0 560 120" role="img" aria-label="82 African patients found; only 16 have a known month">
          {[...Array(82)].map((_, i) => <Person key={i} x={10 + (i % 27) * 20} y={8 + Math.floor(i / 27) * 30} c={i < 16 ? "#9A6230" : "#CFC8BC"} />)}
        </svg>
        <div className="pnums">
          <div><b>82</b><span>African patients found in papers</span></div>
          <div className="br"><b>16</b><span>of them say <b>which month</b> they got sick. Only these can be tested.</span></div>
          <div className="zero"><b>0</b><span>of those 16 are in West Africa, where our forecast is</span></div>
        </div>
      </div>

      <div className="glassbox">
        <h3>How full of water was the soil when each person got sick?</h3>
        <p className="sub">Each glass is one patient. The fuller the glass, the wetter the soil was that month compared with the rest of the year. The dashed line is a normal month.</p>
        <div className="glasses">
          {CASES.map(([c, m, v], i) => (
            <div className="g" key={i}><Glass v={v} wet={v > 0.5} /><b>{m}</b><span>{c}</span></div>))}
        </div>
        <div className="gverdict">
          <div className="gv"><b>{WET} of 16</b><span>got sick in a month <b>wetter than normal</b></span></div>
          <div className="gv"><b>67%</b><span>average fullness. A random month would be 50%</span></div>
          <div className="gv"><b>1 in 25</b><span>chance this happened by pure luck</span></div>
        </div>
      </div>

      <div className="clues">
        <div className="clue">
          <svg viewBox="0 0 60 60"><circle cx="30" cy="18" r="11" fill="#9A6230" /><path d="M10 56 Q10 32 30 32 Q50 32 50 56 Z" fill="#9A6230" /></svg>
          <div><b>People</b><span>Most got sick when the soil was wet, just like in Taiwan.</span></div>
        </div>
        <div className="clue">
          <svg viewBox="0 0 60 60"><ellipse cx="30" cy="34" rx="22" ry="15" fill="#F2A7B5" /><circle cx="48" cy="30" r="9" fill="#F2A7B5" /><ellipse cx="53" cy="31" rx="4" ry="3" fill="#E07A90" /><rect x="14" y="44" width="5" height="10" fill="#E07A90" /><rect x="36" y="44" width="5" height="10" fill="#E07A90" /></svg>
          <div><b>Pigs in Uganda</b><span>1,035 pigs tested. Infections peaked Oct–Dec, the wet months there.</span></div>
        </div>
        <div className="clue">
          <svg viewBox="0 0 60 60"><rect x="27" y="4" width="6" height="30" rx="2" fill="#6B6B6B" /><path d="M18 32 L42 32 L38 54 Q30 58 22 54 Z" fill="#8A8A8A" /><rect x="0" y="50" width="60" height="10" fill="#8C6239" /></svg>
          <div><b>Soil in Nigeria</b><span>The wettest place had no bacteria. Wet soil tells us <b>when</b>, not <b>where</b>.</span></div>
        </div>
      </div>

      <div className="sowhat2">
        <span className="lab">So what?</span>
        <p>In Africa, people also got sick when the soil was wetter than usual, the same pattern as in Taiwan. With only 16 patients it is <b>a strong hint, not proof yet</b>. That is why we need monthly records from West Africa.</p>
      </div>
    </section>);
}
