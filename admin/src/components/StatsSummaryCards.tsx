import type { FeedbackResponse } from "../types";

type StatsSummaryCardsProps = {
  feedback: FeedbackResponse;
  ratedTotal: number;
  unratedTotal: number;
  totalConversations: number;
};

function formatAverage(value: number) {
  return value.toFixed(2);
}

export default function StatsSummaryCards({
  feedback,
  ratedTotal,
  unratedTotal,
  totalConversations,
}: StatsSummaryCardsProps) {
  const cards = [
    {
      title: "Average rating",
      value: formatAverage(feedback.average),
      hint: "From rated conversations",
    },
    {
      title: "Rated conversations",
      value: String(ratedTotal),
      hint: "Ratings 1-5",
    },
    {
      title: "No feedback given",
      value: String(unratedTotal),
      hint: "Rating 0",
    },
    {
      title: "Total conversations",
      value: String(totalConversations),
      hint: "Rated + unrated",
    },
  ];

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
      {cards.map((card) => (
        <article
          key={card.title}
          className="p-5 bg-white border border-(--primary)/10 shadow-xl"
        >
          <p className="text-sm font-semibold text-slate-600">{card.title}</p>
          <p className="text-3xl font-bold text-(--primary) mt-2">
            {card.value}
          </p>
          <p className="text-sm text-slate-500 mt-1">{card.hint}</p>
        </article>
      ))}
    </section>
  );
}
