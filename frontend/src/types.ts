export type Message = {
  id: string;
  sender: "user" | "bot";
  text: string;
  timestamp: number;
};

export type DirectLineConversation = {
  conversationId: string;
  token: string;
  streamUrl?: string;
};
