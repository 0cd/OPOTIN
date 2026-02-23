import { type JSX } from "react";
import type { Message } from "../types/types";

type Props = {
  message: Message;
  formatTimestamp: (ts: number) => string;
};

export default function ChatMessage({
  message,
  formatTimestamp,
}: Props): JSX.Element {
  return (
    <div
      className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}
    >
      <style>
        {`
          @keyframes message-appear { from { opacity: 0; transform: translateY(6px); } to { opacity:1; transform: translateY(0);} }
        `}
      </style>
      <div
        className={`max-w-[85%] flex flex-col gap-1 mb-2 ${message.sender === "user" ? "items-end" : "items-start"} animate-[message-appear_300ms_ease-in-out]`}
      >
        <p className="text-xs text-gray-400 px-1">
          {message.sender === "user" ? "You" : "Opotin"}
        </p>
        <div
          className={`px-3 py-2 flex flex-col gap-1 rounded-lg text-sm ${
            message.sender === "user"
              ? "bg-(--primary) text-white"
              : "bg-white border border-gray-200"
          }`}
        >
          <p className="whitespace-pre-wrap">{message.text}</p>
          <p
            className={`text-[10px] ${message.sender === "user" ? "text-gray-300" : "text-gray-400"} ${
              message.sender === "user" ? "text-right" : "text-left"
            }`}
          >
            {formatTimestamp(message.timestamp)}
          </p>
        </div>
      </div>
    </div>
  );
}
