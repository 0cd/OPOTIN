import type { RatingItem } from "../types";

type RatingBarsProps = {
  ratings: RatingItem[];
};

const colorByRating: Record<number, string> = {
  0: "#94a3b8",
  1: "#ef4444",
  2: "#f97316",
  3: "#f59e0b",
  4: "#22c55e",
  5: "#16a34a",
};

export default function RatingBars({ ratings }: RatingBarsProps) {
  return (
    <section className="rounded-2xl bg-white border border-(--primary)/10 p-5 sm:p-6 shadow-xl">
      <h2 className="text-xl font-bold text-(--primary)">
        Rating distribution
      </h2>
      <p className="text-sm text-slate-600 mt-1">
        How many chatbot conversations received each score.
      </p>

      <div className="mt-5 flex flex-col gap-4">
        {ratings.map((item) => (
          <div key={item.rating}>
            <div className="flex justify-between items-center text-sm mb-1">
              <span className="font-semibold text-slate-700">{item.label}</span>
              <span className="text-slate-600">
                {item.count} ({item.percentage.toFixed(1)}%)
              </span>
            </div>
            <div className="h-3.5 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${Math.max(item.percentage, item.count > 0 ? 2 : 0)}%`,
                  backgroundColor: colorByRating[item.rating],
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
