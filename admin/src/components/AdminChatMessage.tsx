import { useState } from "react";
import { IoCopyOutline as CopyIcon } from "react-icons/io5";
import { formatMessageTimestamp } from "../utils/formatMessageTimestamp";
import { formatMessageText } from "../utils/formatMessageText";

type Message = {
  id?: string;
  sender: "user" | "bot";
  text: string;
  timestamp: number;
};

export default function AdminChatMessage({ message }: { message: Message }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  };

  return (
    <div
      className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}
    >
      <div
        className={`max-w-[90%] group flex flex-col gap-1 ${message.sender === "user" ? "items-end" : "items-start"}`}
      >
        <div className="flex flex-row w-full gap-2 items-center justify-between px-1">
          {message.sender === "user" ? (
            <button
              aria-label="Copy message"
              title={copied ? "Copied!" : "Copy message"}
              onClick={handleCopy}
              className="cursor-pointer text-gray-400 hover:text-gray-800 opacity-0 group-hover:opacity-100 transition-all duration-200"
            >
              <CopyIcon className="w-3.5 h-3.5" />
            </button>
          ) : null}

          <p className="text-xs text-gray-400">
            {message.sender === "user" ? "User" : "Opotin"}
          </p>

          {message.sender === "bot" ? (
            <button
              title={copied ? "Copied!" : "Copy message"}
              onClick={handleCopy}
              className="text-gray-400 hover:text-gray-800 opacity-0 group-hover:opacity-100 transition-all duration-200"
            >
              <CopyIcon className="w-3.5 h-3.5" />
            </button>
          ) : null}
        </div>

        <div
          className={`px-3 py-2 flex flex-col gap-1 rounded-lg text-sm max-w-full overflow-hidden ${message.sender === "user" ? "bg-(--primary) text-white" : "bg-white border border-gray-200"}`}
        >
          {message.sender === "bot" ? (
            <div className="prose prose-sm max-w-none wrap-break-word">
              {formatMessageText(message.text)}
            </div>
          ) : (
            <p className="whitespace-pre-wrap">{message.text}</p>
          )}

          <p
            className={`text-[10px] ${message.sender === "user" ? "text-gray-300 text-right" : "text-gray-400 text-left"}`}
          >
            {formatMessageTimestamp(message.timestamp)}
          </p>
        </div>
      </div>
    </div>
  );
}
