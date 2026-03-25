import { useEffect, useRef, useState } from "react";
import type { RatingItem } from "../types";
import { getChartColor } from "../utils/getChartColor";

type RatingBarsProps = {
  ratings: RatingItem[];
};

function useCountUp(target: number, duration: number, active: boolean) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!active || target === 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setValue(target);
      return;
    }
    const start = performance.now();
    let raf: number;
    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      // ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(eased * target));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration, active]);
  return value;
}

function Bar({
  item,
  index,
  isVisible,
  isBest,
}: {
  item: RatingItem;
  index: number;
  isVisible: boolean;
  isBest: boolean;
}) {
  const [hovered, setHovered] = useState(false);
  const color = getChartColor(item.rating);
  const targetWidth = Math.max(item.percentage, item.count > 0 ? 2 : 0);

  // Stagger: each bar starts 80ms after the previous
  const delay = index * 80;

  const animatedCount = useCountUp(item.count, 600 + delay, isVisible);

  return (
    <div
      className="group"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Label row */}
      <div className="flex justify-between items-center mb-2">
        <div className="flex items-center gap-2">
          <span
            className="text-sm font-semibold transition-colors duration-150"
            style={{ color: hovered ? color : undefined }}
          >
            {item.label}
          </span>

          {isBest && item.count > 0 && (
            <span
              className="text-xs font-semibold px-1.5 py-0.5 rounded-full"
              style={{
                backgroundColor: `${color}18`,
                color,
                border: `1px solid ${color}30`,
              }}
            >
              Top
            </span>
          )}
        </div>

        <div className="flex items-baseline gap-1.5">
          <span className="text-xs text-slate-400 tabular-nums">
            ({item.percentage.toFixed(1)}%)
          </span>
          <span
            className="text-sm w-8 text-right font-bold tabular-nums transition-colors duration-150"
            style={{ color: hovered ? color : undefined }}
          >
            {animatedCount}
          </span>
        </div>
      </div>

      {/* Bar track */}
      <div className="relative h-3 rounded-full bg-slate-100 overflow-hidden">
        {/* Filled portion */}
        <div
          className="absolute inset-y-0 left-0 rounded-full"
          style={{
            width: isVisible ? `${targetWidth}%` : "0%",
            backgroundColor: color,
            transitionProperty: "width",
            transitionTimingFunction: "cubic-bezier(0.34, 1.10, 0.64, 1)",
            transitionDuration: `${700 + index * 60}ms`,
            transitionDelay: isVisible ? `${delay}ms` : "0ms",
          }}
        />

        {/* Shimmer overlay on hover */}
        <div
          className="absolute inset-y-0 left-0 rounded-full pointer-events-none"
          style={{
            width: isVisible ? `${targetWidth}%` : "0%",
            background:
              "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.35) 50%, transparent 100%)",
            backgroundSize: "200% 100%",
            transitionProperty: "width",
            transitionTimingFunction: "cubic-bezier(0.34, 1.10, 0.64, 1)",
            transitionDuration: `${700 + index * 60}ms`,
            transitionDelay: isVisible ? `${delay}ms` : "0ms",
            animation: hovered ? "shimmer 1.2s ease-in-out infinite" : "none",
          }}
        />
      </div>

      {/* Subtle bottom rule */}
      <style>{`
        @keyframes shimmer {
          0%   { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </div>
  );
}

export default function RatingBars({ ratings }: RatingBarsProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Find the rating with the highest count (ignoring zero)
  const bestRating = ratings.reduce<RatingItem | null>((best, item) => {
    if (item.count === 0) return best;
    if (!best || item.count > best.count) return item;
    return best;
  }, null);

  return (
    <section
      ref={sectionRef}
      className="bg-white border border-(--primary)/10 p-5 sm:p-6 shadow-xl"
    >
      <h2 className="text-xl font-bold text-(--primary)">
        Rating distribution
      </h2>
      <p className="text-sm text-slate-600 mt-1">
        How many chatbot conversations received each score.
      </p>

      <div className="mt-5 flex flex-col gap-5">
        {ratings.map((item, index) => (
          <Bar
            key={item.rating}
            item={item}
            index={index}
            isVisible={isVisible}
            isBest={bestRating?.rating === item.rating}
          />
        ))}
      </div>
    </section>
  );
}
