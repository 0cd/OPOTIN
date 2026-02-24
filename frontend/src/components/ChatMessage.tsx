import { type JSX } from "react";
import type { Message } from "../types";
import { formatMessageText } from "../utils/formatMessageText";
import { formatMessageTimestamp } from "../utils/formatMessageTimestamp";

type Props = {
  message: Message;
};

export default function ChatMessage({ message }: Props): JSX.Element {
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
        className={`max-w-[90%] flex flex-col gap-1 ${message.sender === "user" ? "items-end" : "items-start"} animate-[message-appear_300ms_ease-in-out]`}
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
          {message.sender === "bot" ? (
            <div className="prose prose-sm max-w-none">
              {formatMessageText(message.text)}
            </div>
          ) : (
            <p className="whitespace-pre-wrap">{message.text}</p>
          )}
          <p
            className={`text-[10px] ${message.sender === "user" ? "text-gray-300" : "text-gray-400"} ${
              message.sender === "user" ? "text-right" : "text-left"
            }`}
          >
            {formatMessageTimestamp(message.timestamp)}
          </p>
        </div>
      </div>
    </div>
  );
}
