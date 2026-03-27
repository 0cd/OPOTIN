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

export type Activity = {
  id?: string;
  from?: { id?: string; role?: string };
  text?: string;
  timestamp: number;
};

export type ConversationRow = {
  id: number;
  conversation_id: string;
  rating: number;
  created_at: string;
  [key: string]: unknown;
};

export type MessageState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "loaded"; activities: Activity[] };
