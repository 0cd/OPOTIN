import type { FeedbackResponse, RatingItem, RatingCounts } from "../types";
import RatingBars from "./RatingBars";
import RatingDonut from "./RatingDonut";
import StatsSummaryCards from "./StatsSummaryCards";
import ConversationsList from "./ConversationsList";

type StatisticsDashboardProps = {
  feedback: FeedbackResponse;
};

function sumRatings(counts: RatingCounts, from: number, to: number) {
  let sum = 0;
  for (let rating = from; rating <= to; rating += 1) {
    sum += counts[rating as keyof RatingCounts];
  }
  return sum;
}

function toRatingItems(counts: RatingCounts): RatingItem[] {
  const total = sumRatings(counts, 0, 5);

  return [0, 1, 2, 3, 4, 5].map((rating) => {
    const count = counts[rating as keyof RatingCounts];
    const percentage = total === 0 ? 0 : (count / total) * 100;

    return {
      rating: rating as RatingItem["rating"],
      label: rating === 0 ? "No feedback given" : `${rating}`,
      count,
      percentage,
    };
  });
}

export default function StatisticsDashboard({
  feedback,
}: StatisticsDashboardProps) {
  const ratings = toRatingItems(feedback.counts);
  const unratedTotal = feedback.counts[0];
  const ratedTotal = sumRatings(feedback.counts, 1, 5);
  const totalConversations = ratedTotal + unratedTotal;

  return (
    <div className="w-full">
      <main className="max-w-323.75 mx-auto px-4 py-12 flex flex-col gap-6">
        <StatsSummaryCards
          feedback={feedback}
          ratedTotal={ratedTotal}
          unratedTotal={unratedTotal}
          totalConversations={totalConversations}
        />

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <RatingBars ratings={ratings} />
          <RatingDonut ratings={ratings} />
        </div>
      </main>

      {/* Conversations list (rated conversations with messages) */}
      <ConversationsList />
    </div>
  );
}
