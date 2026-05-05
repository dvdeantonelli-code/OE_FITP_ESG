const { useState, useMemo } = React;

function TrajectoryChart({ horizons, seriesFocus = null }) {
  const W = 1100, H = 320;
  const pad = { l: 52, r: 24, t: 20, b: 40 };
  const innerW = W - pad.l - pad.r, innerH = H - pad.t - pad.b;
  const scoreMin = 50, scoreMax = 100;
  const xFor = i => pad.l + (innerW * i) / (horizons.length - 1);
  const yFor = v => pad.t + innerH * (1 - (v - scoreMin) / (scoreMax - scoreMin));
  const pathMain = horizons.map((h, i) => `${i===0?"M":"L"} ${xFor(i)} ${yFor(h.score)}`).join(" ");
  const dimKeys = ["E","S","G"];
  const dimColors = { E:"var(--dim-E)", S:"var(--dim-S)", G:"var(--dim-G)" };
  const [hover, setHover] = useState(null);
  const [hoveredDim, setHoveredDim] = useState(null);
  const [seriesHover, setSeriesHover] = useState(null);
  const activeSeries = seriesHover ?? seriesFocus;
  const gridlines = [60,70,80,90,100];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width:"100%", height:"100%", display:"block" }}>
      {gridlines.map(v => (
        <g key={v}>
          <line x1={pad.l} x2={W-pad.r} y1={yFor(v)} y2={yFor(v)} stroke="#ececec" strokeDasharray={v===100?"none":"2 4"} />
          <text x={pad.l-10} y={yFor(v)+4} fontSize="11" fill="#999" textAnchor="end" fontFamily="var(--font-family-mono)">{v}</text>
        </g>
      ))}
      <defs>
        <linearGradient id="trajGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4400b3" />
          <stop offset="100%" stopColor="#4400b3" stopOpacity="0" />
        </linearGradient>
      </defs>
      {dimKeys.map(k => {
        const pts = horizons.map((h,i) => h.dimensions ? { x:xFor(i), y:yFor(h.dimensions[k].score) } : null).filter(Boolean);
        if (pts.length < 2) return null;
        const isActive = activeSeries === null || activeSeries === k;
        return (
          <g
            key={k}
            opacity={isActive ? (activeSeries === null ? 0.72 : 1) : 0.18}
            style={{
              transition:"opacity 0.22s ease, transform 0.22s ease",
              transformBox:"fill-box",
              transformOrigin:"center center",
              transform: activeSeries === k ? "translateY(-1px) scale(1.01)" : "translateY(0) scale(1)",
            }}
          >
            <path d={pts.map((p,i) => `${i===0?"M":"L"} ${p.x} ${p.y}`).join(" ")} fill="none" stroke={dimColors[k]} strokeWidth={activeSeries===k ? "3.1" : "2.2"} strokeDasharray="3 3" />
            {pts.map((p,i) => <circle key={i} cx={p.x} cy={p.y} r={activeSeries===k ? "4.6" : "3.8"} fill={dimColors[k]} />)}
            <text x={pts[0].x-6} y={pts[0].y+4} textAnchor="end" fontSize="11" fill={dimColors[k]} fontFamily="var(--font-family-mono)" fontWeight="700">{k}</text>
            <path
              d={pts.map((p,i) => `${i===0?"M":"L"} ${p.x} ${p.y}`).join(" ")}
              fill="none"
              stroke="transparent"
              strokeWidth="52"
              strokeLinecap="round"
              strokeLinejoin="round"
              pointerEvents="stroke"
              onMouseEnter={() => setSeriesHover(k)}
              onMouseLeave={() => setSeriesHover(null)}
            />
          </g>
        );
      })}
      <path d={`${pathMain} L ${xFor(horizons.length-1)} ${yFor(scoreMin)} L ${xFor(0)} ${yFor(scoreMin)} Z`} fill="url(#trajGrad)" opacity="0.12" pointerEvents="none" />
      <path
        d={pathMain}
        fill="none"
        stroke="#0a0a0a"
        strokeWidth={activeSeries === "overall" ? "3.8" : "3.4"}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={activeSeries === null ? 1 : activeSeries === "overall" ? 1 : 0.18}
      />
      <path
        d={pathMain}
        fill="none"
        stroke="transparent"
        strokeWidth="52"
        strokeLinecap="round"
        strokeLinejoin="round"
        pointerEvents="stroke"
        onMouseEnter={() => setSeriesHover("overall")}
        onMouseLeave={() => setSeriesHover(null)}
      />
      {horizons.map((h,i) => (
        <g key={h.id} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} style={{ cursor:"pointer" }}>
          <circle cx={xFor(i)} cy={yFor(h.score)} r="16" fill="transparent" />
          <circle cx={xFor(i)} cy={yFor(h.score)} r={hover===i?8.5:6.5} fill="white" stroke="#0a0a0a" strokeWidth="3" style={{ transition:"r 0.15s" }} />
          <text x={xFor(i)} y={yFor(h.score) < pad.t + 22 ? yFor(h.score) + 26 : yFor(h.score) - 16} textAnchor="middle" fontFamily="var(--font-family-mono)" fontSize="14" fontWeight="600" fill="#0a0a0a">{h.score.toFixed(2).replace(".",",")}</text>
          <text x={xFor(i)} y={H-pad.b+18} textAnchor="middle" fontFamily="var(--font-family-mono)" fontSize="11" fill="#545454" letterSpacing="0.05em">{h.year.toUpperCase()}</text>
          <text x={xFor(i)} y={H-pad.b+32} textAnchor="middle" fontSize="12" fill="#0a0a0a" fontWeight="500">{h.rating}</text>
        </g>
      ))}
    </svg>
  );
}

function Waterfall({ horizons }) {
  const base = horizons[0], short = horizons[1];
  const dims = ["E","S","G"];
  const dimColors = { E:"var(--dim-E)", S:"var(--dim-S)", G:"var(--dim-G)" };
  const [hovered, setHovered] = useState(null);
  const rawSum = dims.reduce((s,d) => s + (short.dimensions[d].score - base.dimensions[d].score), 0);
  const targetDelta = short.score - base.score;
  const k = targetDelta / rawSum;
  let running = base.score;
  const deltas = dims.map(d => {
    const weighted = (short.dimensions[d].score - base.dimensions[d].score) * k;
    const from = running; running += weighted;
    return { d, from, to: running, weighted, label:"Δ "+window.REPORT.dimensionMeta[d].label,
             sub: `${base.dimensions[d].score.toFixed(2)} → ${short.dimensions[d].score.toFixed(2)}`,
             color: dimColors[d] };
  });
  const steps = [
    { kind:"total", label:"Baseline 2024", value: base.score, color:"#2c2c2c" },
    ...deltas.map(x => ({ kind:"delta", ...x })),
    { kind:"total", label:"Breve 2025", value: short.score, color:"var(--brand-primary)" },
  ];
  const W = 1100, H = 360;
  const pad = { l:56, r:24, t:20, b:70 };
  const innerW = W - pad.l - pad.r, innerH = H - pad.t - pad.b;
  const yMin = 50, yMax = 100;
  const yFor = v => pad.t + innerH * (1 - (v - yMin) / (yMax - yMin));
  const n = steps.length;
  const colW = innerW / n;
  const barW = Math.min(100, colW * 0.55);
  const xFor = i => pad.l + colW*i + (colW - barW)/2;
  const gridlines = [50,60,70,80,90,100];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width:"100%", height:"100%", display:"block" }}>
      {gridlines.map(v => (
        <g key={v}>
          <line x1={pad.l} x2={W-pad.r} y1={yFor(v)} y2={yFor(v)} stroke="#ececec" strokeDasharray="2 4" />
          <text x={pad.l-10} y={yFor(v)+4} fontSize="11" fill="#999" textAnchor="end" fontFamily="var(--font-family-mono)">{v}</text>
        </g>
      ))}
      {steps.map((s,i) => {
        const x = xFor(i), cx = x + barW/2;
        const dimOpacity = hovered !== null ? (hovered === i ? 1 : 0.28) : 1;
        if (s.kind === "total") {
          const yTop = yFor(s.value), yBot = yFor(yMin);
          return (
            <g
              key={i}
              opacity={dimOpacity}
              style={{
                cursor:"default",
                transition:"opacity 0.25s ease, transform 0.25s ease",
                transformBox:"fill-box",
                transformOrigin:"center bottom",
                transform: hovered === i ? "translateY(-2px) scale(1.02)" : "translateY(0) scale(1)",
              }}
            >
              <rect x={x} y={yTop} width={barW} height={yBot-yTop} fill={s.color} />
              <text x={cx} y={yTop-8} textAnchor="middle" fontFamily="var(--font-family-mono)" fontSize="16" fontWeight="600" fill="#0a0a0a">{s.value.toFixed(2).replace(".",",")}</text>
              <text x={cx} y={H-pad.b+20} textAnchor="middle" fontSize="13" fill="#2c2c2c" fontWeight="500">{s.label}</text>
              <rect
                x={x}
                y={pad.t}
                width={barW}
                height={innerH}
                fill="transparent"
                pointerEvents="all"
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered(null)}
              />
            </g>
          );
        }
        const yTop = yFor(Math.max(s.from, s.to));
        const yBot = yFor(Math.min(s.from, s.to));
        return (
          <g
            key={i}
            opacity={dimOpacity}
            style={{
              cursor:"pointer",
              transition:"opacity 0.25s ease, transform 0.25s ease",
              transformBox:"fill-box",
              transformOrigin:"center bottom",
              transform: hovered === i ? "translateY(-2px) scale(1.02)" : "translateY(0) scale(1)",
            }}
          >
            {i>0 && <line x1={xFor(i-1)+barW} x2={x} y1={yFor(steps[i-1].kind==="total"?steps[i-1].value:steps[i-1].to)} y2={yFor(steps[i-1].kind==="total"?steps[i-1].value:steps[i-1].to)} stroke="#999" strokeDasharray="2 3" />}
            <rect x={x} y={yTop} width={barW} height={Math.max(2, yBot-yTop)} fill={s.color} />
            <text x={cx} y={yTop-8} textAnchor="middle" fontFamily="var(--font-family-mono)" fontSize="13" fontWeight="600" fill={s.color}>+{s.weighted.toFixed(2).replace(".",",")}</text>
            <text x={cx} y={H-pad.b+20} textAnchor="middle" fontSize="13" fill="#2c2c2c" fontWeight="500">{s.label}</text>
            <text x={cx} y={H-pad.b+36} textAnchor="middle" fontSize="11" fill="#999" fontFamily="var(--font-family-mono)">{s.sub}</text>
            <rect
              x={x}
              y={pad.t}
              width={barW}
              height={innerH}
              fill="transparent"
              pointerEvents="all"
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
            />
          </g>
        );
      })}
      <line x1={xFor(n-2)+barW} x2={xFor(n-1)} y1={yFor(steps[n-2].to)} y2={yFor(steps[n-2].to)} stroke="#999" strokeDasharray="2 3" />
    </svg>
  );
}

Object.assign(window, { TrajectoryChart, Waterfall });
