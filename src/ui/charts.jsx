import { useEffect, useRef, useState } from 'react';
import { C, MONO } from '../theme.js';

// SVG charts

import { BAND_COLORS, CHART_COLORS } from '../theme.js';

// Hour label
function formatHour12(hourStr) {
  const hour = Number(hourStr);
  if (Number.isNaN(hour)) return hourStr;
  const period = hour < 12 ? 'AM' : 'PM';
  const twelve = hour % 12 === 0 ? 12 : hour % 12;
  return `${twelve}${period}`;
}

// Stacked bars
// the chart's real width, so bars fill the panel instead of being letterboxed inside a fixed viewBox
function useWidth(fallback) {
  const ref = useRef(null);
  const [width, setWidth] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(([entry]) => {
      const w = Math.round(entry.contentRect.width);
      if (w > 0) setWidth(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width];
}

export function StackedBars({ data, keys, height = 150, xKey = 'hour', currentIndex = null }) {
  const [ref, width] = useWidth(720);
  const padBottom = currentIndex === null ? 18 : 30;
  const barGap = 3;
  const barWidth = (width - (data.length - 1) * barGap) / data.length;
  const max = Math.max(...data.map((d) => keys.reduce((sum, k) => sum + (d[k] || 0), 0)), 1);
  const plot = height - padBottom;

  return (
    <div ref={ref} style={{ width: '100%' }}>
    <svg viewBox={`0 0 ${width} ${height}`} width="100%" height={height} role="img" aria-label={currentIndex === null ? 'Alert volume by hour' : 'Alert volume by hour, the last bar is the current hour'}>
      <line x1="0" x2={width} y1={plot + 0.5} y2={plot + 0.5} stroke={C.border} />
      {data.map((row, i) => {
        const x = i * (barWidth + barGap);
        let y = plot;
        return (
          <g key={row[xKey]}>
            {keys.map((key) => {
              const value = row[key] || 0;
              const h = (value / max) * (plot - 4);
              y -= h;
              return <rect key={key} x={x} y={y} width={barWidth} height={h} fill={CHART_COLORS[key]} rx="1" />;
            })}
            {(i % 3 === 0 || i === currentIndex) && (
              <text
                x={x + barWidth / 2}
                y={currentIndex === null ? height - 5 : height - 17}
                textAnchor="middle"
                fontSize="10"
                fontWeight={i === currentIndex ? 700 : 400}
                fill={i === currentIndex ? C.primaryStrong : C.textMuted}
                fontFamily={MONO}
              >
                {xKey === 'hour' ? formatHour12(row[xKey]) : row[xKey]}
              </text>
            )}
            {i === currentIndex && (
              <text x={x + barWidth / 2} y={height - 5} textAnchor="middle" fontSize="9" fontWeight="700" fill={C.primaryStrong} fontFamily={MONO}>
                NOW
              </text>
            )}
          </g>
        );
      })}
    </svg>
    </div>
  );
}

export function Donut({ segments, size = 140, centerLabel, centerSub }) {
  const total = segments.reduce((sum, s) => sum + s.value, 0) || 1;
  const radius = size / 2 - 12;
  const circumference = 2 * Math.PI * radius;

  // Arc offsets
  const arcs = segments.reduce((acc, segment) => {
    const length = (segment.value / total) * circumference;
    const start = acc.length ? acc[acc.length - 1].start + acc[acc.length - 1].length : 0;
    acc.push({ ...segment, length, start });
    return acc;
  }, []);

  return (
    <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} role="img" aria-label="Severity mix">
      <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
        {arcs.map((arc) => (
          <circle
            key={arc.label}
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={arc.color}
            strokeWidth="14"
            strokeDasharray={`${arc.length} ${circumference - arc.length}`}
            strokeDashoffset={-arc.start}
          />
        ))}
      </g>
      <text x={size / 2} y={size / 2 - 2} textAnchor="middle" fontSize="20" fontWeight="800" fill={C.text}>
        {centerLabel}
      </text>
      <text x={size / 2} y={size / 2 + 14} textAnchor="middle" fontSize="10" fill={C.textSecondary}>
        {centerSub}
      </text>
    </svg>
  );
}

// Sparkline
export function Sparkline({ points, height = 60, threshold, ariaLabel = 'SLA compliance trend' }) {
  const width = 260;
  const known = points.filter((p) => p.pct != null);
  if (!known.length) return null;

  const values = known.map((p) => p.pct);
  const min = Math.min(...values, threshold ?? 100) - 4;
  const max = Math.max(...values, 100);
  const scaleX = (i) => (i / (points.length - 1)) * (width - 8) + 4;
  const scaleY = (v) => height - 6 - ((v - min) / (max - min || 1)) * (height - 16);

  const plotted = points.map((p, i) => ({ ...p, i })).filter((p) => p.pct != null);
  const path = plotted.map((p, n) => `${n === 0 ? 'M' : 'L'} ${scaleX(p.i)} ${scaleY(p.pct)}`).join(' ');
  const last = plotted[plotted.length - 1];
  const area = `${path} L ${scaleX(last.i)} ${height} L ${scaleX(plotted[0].i)} ${height} Z`;
  const pending = points.map((p, i) => ({ ...p, i })).filter((p) => p.pct == null);

  return (
    <svg viewBox={`0 0 ${width} ${height}`} width="100%" height={height} role="img" aria-label={ariaLabel}>
      {threshold != null && (
        <line x1="0" x2={width} y1={scaleY(threshold)} y2={scaleY(threshold)} stroke={C.borderStrong} strokeWidth="1" strokeDasharray="3 3" />
      )}
      <path d={area} fill={C.primarySoft} />
      <path d={path} fill="none" stroke={C.primary} strokeWidth="2" strokeLinejoin="round" />
      {pending.map((p) => (
        <g key={`pending-${p.day}`}>
          <line
            x1={scaleX(last.i)} y1={scaleY(last.pct)}
            x2={scaleX(p.i)} y2={scaleY(threshold ?? last.pct)}
            stroke={C.borderStrong} strokeWidth="1.5" strokeDasharray="2 3"
          />
          <circle cx={scaleX(p.i)} cy={scaleY(threshold ?? last.pct)} r="3" fill={C.surface} stroke={C.borderStrong} strokeWidth="1.5" />
        </g>
      ))}
      {plotted.map((p) => (
        <circle key={p.day} cx={scaleX(p.i)} cy={scaleY(p.pct)} r="2.5" fill={p.pct < (threshold ?? 0) ? C.danger : C.primary} />
      ))}
    </svg>
  );
}

function polarPoint(cx, cy, r, angleDeg) {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy - r * Math.sin(rad) };
}

// Arc path
function arcPath(cx, cy, r, startAngle, endAngle) {
  const start = polarPoint(cx, cy, r, startAngle);
  const end = polarPoint(cx, cy, r, endAngle);
  const largeArc = Math.abs(startAngle - endAngle) > 180 ? 1 : 0;
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y}`;
}

// Gauge
export function Gauge({ value, max = 100, unit = '', bands, size = 148, label, target }) {
  // a single progress arc on a neutral track: the arc takes its band's color, and value == null
  // (nothing to measure yet) shows an empty track and a dash rather than a misleading 0% or 100%
  const W = 200, H = 128, cx = W / 2, cy = 104, r = 78, strokeWidth = 12;
  const empty = value == null;
  const clamped = empty ? 0 : Math.max(0, Math.min(max, value));
  const useBands = bands || [
    { upTo: max * 0.5, color: BAND_COLORS.critical },
    { upTo: max * 0.75, color: BAND_COLORS.high },
    { upTo: max * 0.9, color: BAND_COLORS.medium },
    { upTo: max, color: BAND_COLORS.low },
  ];
  const activeColor = (useBands.find((b) => clamped <= b.upTo) || useBands[useBands.length - 1]).color;
  const endAngle = 180 - (clamped / max) * 180;
  const tick = target == null || empty ? null : [polarPoint(cx, cy, r - 9, 180 - (target / max) * 180), polarPoint(cx, cy, r + 9, 180 - (target / max) * 180)];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={size} height={(size * H) / W} role="img"
      aria-label={empty ? `${label}: no data yet` : `${label}: ${Math.round(clamped)}${unit}`}>
      <path d={arcPath(cx, cy, r, 180, 0)} fill="none" stroke={C.border} strokeWidth={strokeWidth} strokeLinecap="round" />
      {!empty && clamped > 0 && (
        <path d={arcPath(cx, cy, r, 180, endAngle)} fill="none" stroke={activeColor} strokeWidth={strokeWidth} strokeLinecap="round" />
      )}
      {tick && <line x1={tick[0].x} y1={tick[0].y} x2={tick[1].x} y2={tick[1].y} stroke={C.textSecondary} strokeWidth="2.5" />}
      <text x={cx} y={cy - 6} textAnchor="middle" fontSize="30" fontWeight="700" fill={empty ? C.textMuted : C.text}
        style={{ fontVariantNumeric: 'tabular-nums' }}>
        {empty ? '—' : `${Math.round(clamped)}${unit}`}
      </text>
    </svg>
  );
}

export function MeterRow({ label, value, max, caption, color = C.primary, width = '100%' }) {
  const pct = Math.max(0, Math.min(100, (value / (max || 1)) * 100));
  return (
    <div style={{ marginBottom: 10, width }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 4 }}>
        <span style={{ fontSize: 12.5, color: C.text }}>{label}</span>
        <span style={{ fontSize: 11.5, color: C.textSecondary, fontFamily: MONO, whiteSpace: 'nowrap' }}>{caption}</span>
      </div>
      <div style={{ height: 6, background: C.surfaceAlt, borderRadius: 3, overflow: 'hidden', border: `1px solid ${C.border}` }}>
        <div style={{ width: `${pct}%`, height: '100%', background: color }} />
      </div>
    </div>
  );
}

export function Funnel({ stages, format }) {
  const max = Math.max(...stages.map((s) => s.value), 1);
  return (
    <div>
      {stages.map((stage, i) => {
        const pct = Math.max(1.5, (stage.value / max) * 100);
        const tint = [C.primary, C.primaryStrong, C.info, C.warning, C.success][i] || C.primary;
        return (
          <div key={stage.stage} style={{ marginBottom: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 3 }}>
              <span style={{ fontSize: 12.5, color: C.text }}>{stage.stage}</span>
              <span style={{ fontSize: 12.5, fontWeight: 700, color: C.text, fontFamily: MONO }}>{format(stage.value)}</span>
            </div>
            <div style={{ height: 8, borderRadius: 4, background: C.surfaceAlt, border: `1px solid ${C.border}`, overflow: 'hidden' }}>
              <div style={{ width: `${pct}%`, height: '100%', background: tint }} />
            </div>
            {stage.note && <div style={{ fontSize: 11, color: C.textMuted, marginTop: 3 }}>{stage.note}</div>}
          </div>
        );
      })}
    </div>
  );
}
