import { type JSX, useState } from "react";
import type { Message } from "../types";
import { formatMessageText } from "../utils/formatMessageText";
import { formatMessageTimestamp } from "../utils/formatMessageTimestamp";
import { IoCopyOutline as CopyIcon } from "react-icons/io5";
import Tooltip from "./Tooltip";

type Props = {
  message: Message;
};

export default function ChatMessage({ message }: Props): JSX.Element {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy message:", err);
    }
  };

  return (
    <div
      className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}
    >
      <style>{`
        @keyframes message-appear {
          from { opacity: 0; transform: translateY(6px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <div
        className={`max-w-[90%] group flex flex-col gap-1 ${
          message.sender === "user" ? "items-end" : "items-start"
        } animate-[message-appear_300ms_ease-in-out]`}
      >
        {/* Sender label + copy icon row */}
        <div className="flex flex-row w-full gap-2 items-center justify-between px-1">
          {message.sender === "user" ? (
            <Tooltip
              content={copied ? "Copied!" : "Copy message"}
              position="top"
            >
              <CopyIcon
                className="w-3.5 h-3.5 cursor-pointer text-gray-400 hover:text-gray-800 opacity-0 group-hover:opacity-100 transition-all duration-200"
                onClick={handleCopy}
              />
            </Tooltip>
          ) : null}

          <p className="text-xs text-gray-400">
            {message.sender === "user" ? "You" : "Opotin"}
          </p>

          {message.sender === "bot" ? (
            <Tooltip
              content={copied ? "Copied!" : "Copy message"}
              position="top"
            >
              <CopyIcon
                className="w-3.5 h-3.5 cursor-pointer text-gray-400 hover:text-gray-800 opacity-0 group-hover:opacity-100 transition-all duration-200"
                onClick={handleCopy}
              />
            </Tooltip>
          ) : null}
        </div>

        {/* Bubble */}
        <div
          className={`px-3 py-2 flex flex-col gap-1 rounded-lg text-sm max-w-full overflow-hidden ${
            message.sender === "user"
              ? "bg-(--primary) text-white"
              : "bg-white border border-gray-200"
          }`}
        >
          {message.sender === "bot" ? (
            <div className="prose prose-sm max-w-none wrap-break-word">
              {formatMessageText(message.text)}
            </div>
          ) : (
            <p className="whitespace-pre-wrap">{message.text}</p>
          )}
          <p
            className={`text-[10px] ${
              message.sender === "user"
                ? "text-gray-300 text-right"
                : "text-gray-400 text-left"
            }`}
          >
            {formatMessageTimestamp(message.timestamp)}
          </p>
        </div>
      </div>
    </div>
  );
}
