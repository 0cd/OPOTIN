export type RatingCounts = Record<0 | 1 | 2 | 3 | 4 | 5, number>;

export type FeedbackResponse = {
  counts: RatingCounts;
  average: number;
};

export type RatingItem = {
  rating: 0 | 1 | 2 | 3 | 4 | 5;
  label: string;
  count: number;
  percentage: number;
};
