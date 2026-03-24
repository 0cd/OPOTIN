import type { RatingItem } from "../types";

type RatingDonutProps = {
  ratings: RatingItem[];
  totalConversations: number;
};

const segmentColors = [
  "#94a3b8",
  "#ef4444",
  "#f97316",
  "#f59e0b",
  "#22c55e",
  "#16a34a",
];

function buildConicGradient(ratings: RatingItem[]) {
  const total = ratings.reduce((sum, item) => sum + item.count, 0);

  if (total === 0) {
    return "conic-gradient(#e2e8f0 0deg 360deg)";
  }

  let current = 0;
  const segments: string[] = [];

  ratings.forEach((item, index) => {
    const arc = (item.count / total) * 360;
    const start = current;
    const end = current + arc;
    segments.push(`${segmentColors[index]} ${start}deg ${end}deg`);
    current = end;
  });

  return `conic-gradient(${segments.join(", ")})`;
}

export default function RatingDonut({
  ratings,
  totalConversations,
}: RatingDonutProps) {
  return (
    <section className="rounded-2xl bg-white border border-(--primary)/10 p-5 sm:p-6 shadow-xl">
      <h2 className="text-xl font-bold text-(--primary)">
        Share of all conversations
      </h2>
      <p className="text-sm text-slate-600 mt-1">
        Visual split between unrated and each score from 1 to 5.
      </p>

      <div className="mt-6 flex flex-col md:flex-row items-center gap-6">
        <div className="relative w-48 h-48 sm:w-56 sm:h-56 shrink-0">
          <div
            className="absolute inset-0 rounded-full"
            style={{ backgroundImage: buildConicGradient(ratings) }}
          />
          <div className="absolute inset-[24%] rounded-full bg-white border border-slate-200 flex flex-col items-center justify-center">
            <span className="text-xs uppercase tracking-wide text-slate-500">
              Total
            </span>
            <span className="text-2xl font-bold text-(--primary)">
              {totalConversations}
            </span>
          </div>
        </div>

        <ul className="w-full space-y-2">
          {ratings.map((item, index) => (
            <>
              <li
                key={item.rating}
                className="flex items-center justify-between text-sm"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: segmentColors[index] }}
                  />
                  <span className="text-slate-700">{item.label}</span>
                </div>
                <span className="text-slate-600 font-semibold">
                  {item.count}
                </span>
              </li>
              {index !== ratings.length - 1 && (
                <hr className="border-slate-200" />
              )}
            </>
          ))}
        </ul>
      </div>
    </section>
  );
}
