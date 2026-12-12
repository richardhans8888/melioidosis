/* The model-score scene for a young reader: a robot student takes a test,
   then the teacher runs four checks to see whether it really learned about weather. */

const MONTH = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];
const CX = i => 560 + i * 34 + 17;                                   // month cell centre
// sick dots: where they really are (Jul-Sep) and where they go when shuffled
const DOTS = [[6, 0], [7, 2], [7, 10], [8, 4], [6.5, 11], [8, 1], [7.5, 5], [6.8, 8], [8.3, 3]];
const DOTY = [0, 14, 28, 0, 14, 28, 0, 14, 28];

const Robot = ({ x, y, s = 1, mood = "" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} className={`robot ${mood}`}>
    <line x1="55" y1="0" x2="55" y2="-22" stroke="#9FC3EE" strokeWidth="5" strokeLinecap="round" />
    <circle cx="55" cy="-26" r="8" fill="#FFD166" />
    <rect x="0" y="0" width="110" height="88" rx="24" fill="#5B9BE0" />
    <rect x="14" y="16" width="82" height="48" rx="14" fill="#14243A" />
    <circle className="eye" cx="38" cy="40" r="8" fill="#9FF0FF" />
    <circle className="eye" cx="72" cy="40" r="8" fill="#9FF0FF" />
    <rect x="15" y="94" width="80" height="70" rx="16" fill="#4A86CC" />
    <rect x="38" y="112" width="34" height="22" rx="5" fill="#9FC3EE" />
    <rect x="-14" y="104" width="22" height="50" rx="11" fill="#4A86CC" />
    <rect x="102" y="104" width="22" height="50" rx="11" fill="#4A86CC" />
  </g>);

const Bubble = ({ x, y, w, children, tone = "" }) => (
  <g className={`bubble ${tone}`}>
    <rect x={x} y={y} width={w} height="64" rx="16" />
    <path d={`M${x + 26} ${y + 62} L${x + 6} ${y + 88} L${x + 52} ${y + 62} Z`} />
    <text x={x + w / 2} y={y + 40} textAnchor="middle">{children}</text>
  </g>);

const Cloud = ({ x, y, crossed }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M10 40 Q0 40 0 28 Q0 14 16 14 Q20 0 38 0 Q56 0 60 16 Q76 14 78 28 Q78 40 66 40 Z" fill="#9FC3EE" />
    {[14, 30, 46, 62].map(d => <line key={d} x1={d} y1="48" x2={d - 6} y2="62" stroke="#5B9BE0" strokeWidth="4" strokeLinecap="round" />)}
    {crossed && <g stroke="#FF6B7F" strokeWidth="8" strokeLinecap="round"><line x1="-6" y1="-6" x2="84" y2="68" /><line x1="84" y1="-6" x2="-6" y2="68" /></g>}
  </g>);

export default function AucIllo() {
  return (
    <div className="aucillo">
      <svg id="aucscene" className="s0" viewBox="0 0 1000 420" role="img" aria-label="A robot student takes a test about Taiwan's weather and sick weeks, then four checks show it did not really learn about the weather">
        {/* the calendar shared by scenes 0 and 1 */}
        <g className="cal">
          <text x="560" y="96" className="cap">One year in Taiwan</text>
          {MONTH.map((m, i) => (
            <g key={i}>
              <rect x={560 + i * 34 + 2} y="108" width="30" height="104" rx="6" className={`mcell ${i >= 6 && i <= 8 ? "hot" : ""}`} />
              <text x={CX(i)} y="232" textAnchor="middle" className="mlab">{m}</text>
            </g>))}
          <g className="rain"><Cloud x={735} y={30} /></g>
          {DOTS.map(([a, b], k) => (
            <circle key={k} className="sick" r="9" cx="0" cy="0"
              style={{ "--x0": `${CX(a)}px`, "--x1": `${CX(b)}px`, "--y": `${132 + DOTY[k] * 1.9}px` }} />))}
          <text x="560" y="262" className="cap sc0t">Red dots = weeks people got sick. Right after the rain.</text>
          <text x="560" y="262" className="cap sc1t">Mixed up! They don&apos;t follow the rain anymore.</text>
        </g>

        {/* scene 2: no weather, only city names */}
        <g className="sc sc2">
          <Cloud x={600} y={40} crossed />
          <text x="700" y="80" className="big">No weather!</text>
          {[["Kaoping", 6], ["Southern", 4], ["Central", 2], ["Taipei", 1]].map(([n, k], i) => (
            <g key={n} transform={`translate(560 ${130 + i * 32})`}>
              <text x="0" y="16" className="city">{n}</text>
              {[...Array(k)].map((_, j) => <circle key={j} cx={110 + j * 22} cy="10" r="8" className="sickf" />)}
            </g>))}
          <text x="560" y="272" className="cap">Kaoping week vs Taipei week? Pick Kaoping. Right most of the time.</text>
        </g>

        {/* scene 3: a kid with a calendar */}
        <g className="sc sc3">
          <g transform="translate(640 40)">
            <circle cx="50" cy="34" r="30" fill="#F2C9A0" />
            <path d="M20 30 Q50 -6 80 30 Q72 12 50 12 Q28 12 20 30" fill="#3A2A1E" />
            <circle cx="40" cy="36" r="4" fill="#222" /><circle cx="60" cy="36" r="4" fill="#222" />
            <path d="M40 50 Q50 58 60 50" stroke="#222" strokeWidth="3" fill="none" strokeLinecap="round" />
            <rect x="18" y="70" width="64" height="80" rx="16" fill="#E0A43A" />
            <rect x="70" y="80" width="96" height="74" rx="8" fill="#fff" />
            <rect x="70" y="80" width="96" height="18" rx="8" fill="#FF6B7F" />
            {[0, 1, 2, 3, 4, 5, 6, 7, 8].map(k => <rect key={k} x={78 + (k % 3) * 28} y={104 + Math.floor(k / 3) * 15} width="22" height="11" rx="2" fill={k >= 6 ? "#FF6B7F" : "#EEE"} />)}
          </g>
          <Bubble x={720} y={-6} w={260} tone="warm">&ldquo;People get sick in summer.&rdquo;</Bubble>
          <text x="560" y="250" className="cap">Just a calendar. No computer, no weather.</text>
          <g transform="translate(560 274)">
            <rect width="190" height="40" rx="10" className="badge warm" /><text x="95" y="27" textAnchor="middle" className="bt">Calendar kid: 66</text>
            <rect x="204" width="190" height="40" rx="10" className="badge" /><text x="299" y="27" textAnchor="middle" className="bt">Robot: 64</text>
          </g>
        </g>

        {/* scene 4: a city it never studied */}
        <g className="sc sc4">
          {["Kaoping", "Southern", "Central", "Northern", "Taipei", "Eastern"].map((n, i) => (
            <g key={n} transform={`translate(${560 + (i % 3) * 136} ${70 + Math.floor(i / 3) * 96})`}>
              <rect width="124" height="80" rx="12" className={`cityb ${n === "Central" ? "new" : ""}`} />
              <text x="62" y={n === "Central" ? 36 : 46} textAnchor="middle" className="city">{n}</text>
              {n === "Central" && <text x="62" y="66" textAnchor="middle" className="qm">never seen</text>}
            </g>))}
          <text x="560" y="272" className="cap">Studied 5 cities. Tested on the 6th.</text>
        </g>

        {/* scene 5: what it really learned */}
        <g className="sc sc5">
          <g className="thought">
            <ellipse cx="760" cy="110" rx="200" ry="84" />
            <circle cx="560" cy="210" r="12" /><circle cx="530" cy="236" r="7" />
            <text x="760" y="96" textAnchor="middle" className="tt">&ldquo;Kaoping = lots of sick weeks.</text>
            <text x="760" y="128" textAnchor="middle" className="tt">Taipei = hardly any.&rdquo;</text>
          </g>
          <text x="560" y="262" className="cap">It memorised cities, not weather.</text>
        </g>

        {/* the robot and what it says */}
        <Robot x={90} y={92} />
        <Bubble x={210} y={8} w={300} tone="b0">&ldquo;Sick weeks come after rain!&rdquo;</Bubble>
        <Bubble x={210} y={8} w={300} tone="b1">&ldquo;Still easy!&rdquo;</Bubble>
        <Bubble x={210} y={8} w={300} tone="b2">&ldquo;Kaoping? Sick a lot. Easy!&rdquo;</Bubble>
        <Bubble x={210} y={8} w={300} tone="b3">&ldquo;Hmm, I lost to a calendar.&rdquo;</Bubble>
        <Bubble x={210} y={8} w={300} tone="b4">&ldquo;Uh... no idea.&rdquo;</Bubble>
        <Bubble x={210} y={8} w={300} tone="b5">&ldquo;I just remembered names.&rdquo;</Bubble>

        {/* score track */}
        <g className="track">
          <text x="60" y="350" className="cap">Test score</text>
          <rect x="60" y="364" width="880" height="16" rx="8" className="tr" />
          <rect x="60" y="364" width="730" height="16" rx="8" className="sfill" id="aucfill" />
          <g transform="translate(500 372)">
            <circle r="17" className="coin" /><text y="5" textAnchor="middle" className="coint">50</text>
          </g>
          <text x="500" y="408" textAnchor="middle" className="cap">flip a coin</text>
          <text x="60" y="408" className="cap">0</text><text x="940" y="408" textAnchor="end" className="cap">100</text>
        </g>
      </svg>
      <p className="lead"><b id="aucnum">83</b><span><em id="auclab">Robot&apos;s score</em> out of 100</span></p>
    </div>);
}
