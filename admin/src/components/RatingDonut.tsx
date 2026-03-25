import { useState, useRef } from "react";
import type { RatingItem } from "../types";
import { getChartColor } from "../utils/getChartColor";

type RatingDonutProps = {
  ratings: RatingItem[];
};

type TooltipState = {
  visible: boolean;
  x: number;
  y: number;
  label: string;
  count: number;
  percentage: string;
  color: string;
};

const SIZE = 220;
const STROKE = 28;
const R = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * R;
const CENTER = SIZE / 2;
const GAP_DEGREES = 2.5;

function polarToCartesian(cx: number, cy: number, r: number, deg: number) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function buildArcPath(
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
  endDeg: number,
) {
  const start = polarToCartesian(cx, cy, r, startDeg);
  const end = polarToCartesian(cx, cy, r, endDeg);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return [
    `M ${start.x} ${start.y}`,
    `A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y}`,
  ].join(" ");
}

export default function RatingDonut({ ratings }: RatingDonutProps) {
  const [excludeNoFeedback, setExcludeNoFeedback] = useState(false);
  const [tooltip, setTooltip] = useState<TooltipState>({
    visible: false,
    x: 0,
    y: 0,
    label: "",
    count: 0,
    percentage: "0",
    color: "",
  });
  // Hovered rating value — shared key between legend and chart
  const [hoveredRating, setHoveredRating] = useState<
    RatingItem["rating"] | null
  >(null);
  const svgRef = useRef<SVGSVGElement>(null);

  // Legend: all ratings (including zero-count), minus no-feedback when excluded
  const legendRatings = excludeNoFeedback
    ? ratings.filter((r) => r.rating !== null && r.rating !== 0)
    : ratings;

  // Chart: only ratings that actually have conversations
  const chartRatings = legendRatings.filter((r) => r.count > 0);

  const total = chartRatings.reduce((sum, item) => sum + item.count, 0);

  type Segment = {
    item: RatingItem;
    startDeg: number;
    endDeg: number;
    midDeg: number;
    percentage: string;
    path: string;
    color: string;
  };

  const segments: Segment[] = [];
  let cursor = 0;

  chartRatings.forEach((item) => {
    if (total === 0) return;
    const fraction = item.count / total;
    const span = fraction * 360;
    const gapEach = chartRatings.length > 1 ? GAP_DEGREES : 0;
    const start = cursor + gapEach / 2;
    const end = cursor + span - gapEach / 2;
    const mid = (start + end) / 2;
    const color = getChartColor(item.rating);

    segments.push({
      item,
      startDeg: start,
      endDeg: end,
      midDeg: mid,
      percentage: (fraction * 100).toFixed(1),
      path: buildArcPath(CENTER, CENTER, R, start, end),
      color,
    });
    cursor += span;
  });

  // Keyed by rating value so legend <-> chart hover stays in sync
  const segmentByRating = new Map(segments.map((s) => [s.item.rating, s]));

  const handleMouseMove = (
    e: React.MouseEvent<SVGPathElement>,
    seg: Segment,
  ) => {
    const svgRect = svgRef.current?.getBoundingClientRect();
    if (!svgRect) return;
    setTooltip({
      visible: true,
      x: e.clientX - svgRect.left,
      y: e.clientY - svgRect.top,
      label: seg.item.label,
      count: seg.item.count,
      percentage: seg.percentage,
      color: seg.color,
    });
  };

  const handleMouseLeave = () => {
    setTooltip((t) => ({ ...t, visible: false }));
    setHoveredRating(null);
  };

  return (
    <section className="bg-white border border-(--primary)/10 p-5 sm:p-6 shadow-xl">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-xl font-bold text-(--primary)">
            Share of all conversations
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Visual split between unrated and each score from 1 to 5.
          </p>
        </div>

        {/* Styled checkbox */}
        <label className="flex items-center gap-2.5 cursor-pointer select-none group mt-0.5">
          <div className="relative">
            <input
              type="checkbox"
              className="sr-only"
              checked={excludeNoFeedback}
              onChange={(e) => setExcludeNoFeedback(e.target.checked)}
            />
            <div
              className={`w-5 h-5 rounded border-2 transition-all duration-200 flex items-center justify-center
                ${
                  excludeNoFeedback
                    ? "bg-(--primary) border-(--primary)"
                    : "bg-white border-slate-300 group-hover:border-(--primary)/60"
                }`}
            >
              <svg
                className={`w-3 h-3 text-white transition-all duration-150 ${
                  excludeNoFeedback
                    ? "opacity-100 scale-100"
                    : "opacity-0 scale-50"
                }`}
                viewBox="0 0 12 12"
                fill="none"
              >
                <path
                  d="M2 6l3 3 5-5"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
          <span className="text-sm text-slate-600 group-hover:text-slate-800 transition-colors">
            Exclude "No feedback"
          </span>
        </label>
      </div>

      <div className="mt-6 flex flex-col md:flex-row items-center gap-6 md:gap-10">
        {/* SVG Donut */}
        <div
          className="relative shrink-0"
          style={{ width: SIZE, height: SIZE }}
        >
          <svg
            ref={svgRef}
            width={SIZE}
            height={SIZE}
            viewBox={`0 0 ${SIZE} ${SIZE}`}
            className="overflow-visible"
            style={{ filter: "drop-shadow(0 8px 24px rgba(0,0,0,0.10))" }}
          >
            {/* Subtle track ring */}
            <circle
              cx={CENTER}
              cy={CENTER}
              r={R}
              fill="none"
              stroke="#f1f5f9"
              strokeWidth={STROKE}
            />

            {total === 0 ? (
              <circle
                cx={CENTER}
                cy={CENTER}
                r={R}
                fill="none"
                stroke="#e2e8f0"
                strokeWidth={STROKE}
              />
            ) : (
              segments.map((seg, i) => {
                const isHovered = hoveredRating === seg.item.rating;
                return (
                  <g key={seg.item.rating ?? "unrated"}>
                    {/* Glow layer */}
                    <path
                      d={seg.path}
                      fill="none"
                      stroke={seg.color}
                      strokeWidth={STROKE + 10}
                      strokeLinecap="round"
                      opacity={isHovered ? 0.2 : 0}
                      style={{ transition: "opacity 0.2s ease" }}
                      pointerEvents="none"
                    />
                    {/* Main segment */}
                    <path
                      d={seg.path}
                      fill="none"
                      stroke={seg.color}
                      strokeWidth={isHovered ? STROKE + 4 : STROKE}
                      strokeLinecap="round"
                      style={{
                        transition:
                          "stroke-width 0.2s cubic-bezier(.34,1.56,.64,1), filter 0.2s ease",
                        filter: isHovered
                          ? `drop-shadow(0 0 6px ${seg.color}88)`
                          : "none",
                        cursor: "pointer",
                        strokeDasharray: CIRCUMFERENCE,
                        strokeDashoffset: 0,
                        animation: `donut-draw-${i} 0.7s cubic-bezier(.4,0,.2,1) ${i * 0.08}s both`,
                      }}
                      onMouseMove={(e) => {
                        setHoveredRating(seg.item.rating);
                        handleMouseMove(e, seg);
                      }}
                      onMouseLeave={handleMouseLeave}
                    />
                  </g>
                );
              })
            )}

            {/* Center hole content */}
            <circle
              cx={CENTER}
              cy={CENTER}
              r={R - STROKE / 2 - 6}
              fill="white"
            />
            <text
              x={CENTER}
              y={CENTER - 10}
              textAnchor="middle"
              className="fill-slate-400"
              style={{ fontSize: 10, letterSpacing: "0.08em" }}
            >
              TOTAL
            </text>
            <text
              x={CENTER}
              y={CENTER + 16}
              textAnchor="middle"
              style={{
                fontSize: 26,
                fontWeight: 700,
                fill: "var(--primary, #1e293b)",
              }}
            >
              {total}
            </text>

            <defs>
              <style>{`
                ${segments
                  .map(
                    (_, i) => `
                  @keyframes donut-draw-${i} {
                    from { opacity: 0; stroke-width: ${STROKE - 8}px; }
                    to   { opacity: 1; stroke-width: ${STROKE}px; }
                  }
                `,
                  )
                  .join("")}
              `}</style>
            </defs>
          </svg>

          {/* Tooltip */}
          {tooltip.visible && (
            <div
              className="absolute z-10 pointer-events-none"
              style={{ left: tooltip.x + 12, top: tooltip.y - 44 }}
            >
              <div className="bg-white border border-(--primary)/10 text-slate-700 text-xs rounded px-3 py-2 shadow-xl whitespace-nowrap">
                <div className="flex items-center gap-1.5 mb-0.5">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: tooltip.color }}
                  />
                  <span className="font-semibold">{tooltip.label}</span>
                </div>
                <div className="text-slate-400 pl-3.5">
                  {tooltip.count} conversations · {tooltip.percentage}%
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Legend — all legendRatings including zero-count */}
        <ul className="w-full space-y-1.5">
          {legendRatings.map((item, index) => {
            const seg = segmentByRating.get(item.rating);
            const pct = seg ? seg.percentage : "0.0";
            const isHovered = hoveredRating === item.rating;
            const hasData = item.count > 0;

            return (
              <li key={item.rating ?? "unrated"}>
                <div
                  className={`flex items-center justify-between text-sm px-3 py-2 rounded-lg transition-all duration-150 cursor-default
                    ${isHovered ? "bg-slate-50 shadow-sm" : "hover:bg-slate-50/60"}
                    ${!hasData ? "opacity-40" : ""}`}
                  onMouseEnter={() => hasData && setHoveredRating(item.rating)}
                  onMouseLeave={() => setHoveredRating(null)}
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-3 h-3 rounded-full shrink-0 transition-transform duration-150"
                      style={{
                        backgroundColor: getChartColor(item.rating),
                        transform:
                          isHovered && hasData ? "scale(1.3)" : "scale(1)",
                        boxShadow:
                          isHovered && hasData
                            ? `0 0 6px ${getChartColor(item.rating)}88`
                            : "none",
                      }}
                    />
                    <span
                      className={`transition-colors duration-150 ${isHovered && hasData ? "text-slate-900 font-medium" : "text-slate-700"}`}
                    >
                      {item.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`text-xs transition-all duration-150 ${
                        isHovered && hasData
                          ? "text-slate-500"
                          : "text-slate-400"
                      }`}
                    >
                      {pct}%
                    </span>
                    <span
                      className={`font-semibold min-w-8 text-right transition-colors duration-150 ${
                        isHovered && hasData
                          ? "text-slate-900"
                          : "text-slate-600"
                      }`}
                    >
                      {item.count}
                    </span>
                  </div>
                </div>
                {index !== legendRatings.length - 1 && (
                  <hr className="border-slate-100 mx-3" />
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
