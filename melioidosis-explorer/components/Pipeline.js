"use client";

/* The processing pipeline, drawn once and revealed one step at a time as the
   reader scrolls. Every row shows the shape the data has after that step. */

const INK = "#161616", CAP = "#6B6B6B", RULE = "#DEDBD5", CASE = "#C21F3A", RAIN = "#2B6CB0", SOIL = "#9A6230", TINT = "#F4F2EE";

/* a little table glyph: cols x rows of cells */
function Grid({ x, y, cols, rows, w = 11, h = 8, gap = 2.5, fill = "#D9D4CA", accent, accentCols = 0 }) {
  const cells = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      cells.push(<rect key={`${r}-${c}`} x={x + c * (w + gap)} y={y + r * (h + gap)} width={w} height={h} rx={1.5}
        fill={accent && c >= cols - accentCols ? accent : fill} />);
    }
  }
  return <g>{cells}</g>;
}

const Arrow = ({ x, y1, y2, color = "#B9B3A8" }) => (
  <g stroke={color} strokeWidth="2" fill="none">
    <line x1={x} y1={y1} x2={x} y2={y2 - 7} />
    <path d={`M${x - 5} ${y2 - 9} L${x} ${y2 - 2} L${x + 5} ${y2 - 9}`} strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

function Row({ id, y, op, title, sub, shape, children }) {
  return (
    <g className="step" id={id}>
      <text className="op" x="60" y={y - 16}>{op}</text>
      <text className="ttl" x="60" y={y + 8}>{title}</text>
      <text className="sub" x="60" y={y + 30}>{sub}</text>
      {shape && <text className="shape" x="60" y={y + 52}>{shape}</text>}
      {children}
    </g>
  );
}

export default function Pipeline() {
  return (
    <svg viewBox="0 0 1000 780" preserveAspectRatio="xMidYMid meet" role="img"
      aria-label="The processing pipeline: download weather and cases, align to epidemiological weeks, run the soil bucket daily, collapse to weeks, add lags, attach case labels, then split by year for testing">
      {/* 1. sources */}
      <Row id="p1" y={60} op="STEP 1 · DOWNLOAD" title="Two free public downloads" sub="Nothing here is private or paid for.">
        <g>
          <rect x="470" y={22} width="230" height="74" rx="4" fill="#fff" stroke={RAIN} strokeWidth="1.5" />
          <text x="486" y={44} style={{ font: "700 13px var(--sans)", fill: RAIN }}>NASA POWER</text>
          <text x="486" y={64} style={{ font: "400 12px var(--sans)", fill: CAP }}>daily rain and temperature</text>
          <text x="486" y={82} style={{ font: "700 12px var(--sans)", fill: INK }}>67 sites · 8,766 days each</text>
          <rect x="716" y={22} width="230" height="74" rx="4" fill="#fff" stroke={CASE} strokeWidth="1.5" />
          <text x="732" y={44} style={{ font: "700 13px var(--sans)", fill: CASE }}>Taiwan CDC</text>
          <text x="732" y={64} style={{ font: "400 12px var(--sans)", fill: CAP }}>confirmed cases by week</text>
          <text x="732" y={82} style={{ font: "700 12px var(--sans)", fill: INK }}>6 regions · 925 cases</text>
        </g>
      </Row>

      {/* 2. calendar */}
      <Row id="p2" y={175} op="STEP 2 · ALIGN" title="Put both on the same calendar" sub="MMWR epidemiological weeks, which start on Sunday." shape="1,196 weeks">
        <Arrow x={585} y1={100} y2={140} />
        <Arrow x={831} y1={100} y2={140} />
        <g>
          {[...Array(14)].map((_, i) => (
            <rect key={i} x={470 + i * 34} y={150} width={28} height={28} rx={2}
              fill={i % 7 === 0 ? "#fff" : TINT} stroke={i % 7 === 0 ? CASE : RULE} strokeWidth={i % 7 === 0 ? 1.5 : 1} />
          ))}
          <text x="470" y={198} style={{ font: "400 11px var(--sans)", fill: CAP }}>each week starts on a Sunday, not a Monday</text>
        </g>
      </Row>

      {/* 3. bucket */}
      <Row id="p3" y={290} op="STEP 3 · MODEL THE SOIL" title="Run the soil bucket, day by day" sub="Rain fills it, heat empties it, 150 mm when full." shape="8,766 days">
        <Arrow x={700} y1={205} y2={248} />
        <g>
          <rect x="700" y={252} width="180" height="76" rx="3" fill="#8C6239" />
          <rect x="700" y={290} width="180" height="38" fill={RAIN} opacity="0.55" />
          <rect x="700" y={246} width="180" height="7" fill="#5E8F3E" />
          <line x1="690" y1={272} x2="890" y2={272} stroke={CASE} strokeWidth="1.6" strokeDasharray="5 4" />
          <text x="894" y={276} style={{ font: "700 11px var(--sans)", fill: CASE }}>80%</text>
          <text x="700" y={344} style={{ font: "400 12px var(--sans)", fill: CAP }}>one number a day: how full is the soil</text>
        </g>
      </Row>

      {/* 4. weekly */}
      <Row id="p4" y={410} op="STEP 4 · SUMMARISE" title="Collapse the days into weeks" sub="Totals, maxima, saturated days, runoff, dry spells." shape="28 numbers per week">
        <Arrow x={790} y1={350} y2={382} />
        <Grid x={470} y={386} cols={14} rows={4} accent={SOIL} accentCols={5} />
        <text x={470} y={444} style={{ font: "400 11px var(--sans)", fill: CAP }}>brown columns are the soil ones</text>
      </Row>

      {/* 5. features */}
      <Row id="p5" y={510} op="STEP 5 · LOOK BACK" title="Add lags and rolling sums" sub="Up to 7 weeks back, because infection takes 1–3 weeks." shape="185 columns">
        <Arrow x={790} y1={452} y2={482} />
        <Grid x={470} y={486} cols={26} rows={4} w={13} h={7} gap={1.6} accent={SOIL} accentCols={11} />
        <text x={470} y={538} style={{ font: "400 11px var(--sans)", fill: CAP }}>same 28 numbers, repeated at each lag</text>
      </Row>

      {/* 6. label */}
      <Row id="p6" y={600} op="STEP 6 · LABEL" title="Attach the answer to each row" sub="Did this region have a case that week, yes or no?" shape="7,362 rows">
        <Arrow x={790} y1={546} y2={572} />
        <Grid x={470} y={576} cols={24} rows={3} w={13} h={7} gap={1.6} />
        <Grid x={470 + 24 * 14.6 + 10} y={576} cols={1} rows={3} w={13} h={7} gap={1.6} fill={CASE} />
        <text x={470} y={622} style={{ font: "400 11px var(--sans)", fill: CAP }}>8% of the rows are a case week</text>
      </Row>

      {/* 7. split */}
      <Row id="p7" y={700} op="STEP 7 · TEST HONESTLY" title="Train on the past, test on the next year" sub="14 times over, never on weeks the model has seen." shape="14 folds">
        <Arrow x={790} y1={630} y2={658} />
        <g>
          {[...Array(14)].map((_, i) => (
            <g key={i}>
              <rect x={470 + i * 34} y={662} width={13 + i * 1.2} height={10} rx={1.5} fill="#C9C3B8" />
              <rect x={470 + i * 34 + 15 + i * 1.2} y={662} width={10} height={10} rx={1.5} fill={CASE} />
            </g>
          ))}
          <text x={470} y={694} style={{ font: "400 11px var(--sans)", fill: CAP }}>grey = years used for training · red = the year being tested</text>
        </g>
      </Row>
    </svg>
  );
}
