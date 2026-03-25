import { useState } from "react";
import { IoCopyOutline as CopyIcon } from "react-icons/io5";
import type { JSX } from "react";
import { formatMessageTimestamp } from "../utils/formatMessageTimestamp";

type Message = {
  id?: string;
  sender: "user" | "bot";
  text: string;
  timestamp: number;
};

// Minimal markdown-ish formatter used in admin so we don't need extra deps
function formatMessageText(text: string): JSX.Element {
  // Basic preprocessing similar to client
  const pre = String(text)
    .replace(/\s*\([^)]*\[(?:dot|at)\][^)]*\)/g, "")
    .replace(/ \[at\] /g, "@")
    .replace(/ ?\[dot\] ?/g, ".");

  // Code block handling (```)
  if (/```/.test(pre)) {
    const parts = pre.split(/```/g);
    const nodes: JSX.Element[] = [];
    for (let i = 0; i < parts.length; i++) {
      if (i % 2 === 0) {
        // normal text -> paragraphs by double newline
        parts[i].split(/\n\n+/).forEach((p, idx) => {
          nodes.push(
            <p key={`p-${i}-${idx}`} className="my-1">
              {p.split(/\n/).map((line, li) => (
                <span key={li}>
                  {line}
                  {li < p.split(/\n/).length - 1 ? <br /> : null}
                </span>
              ))}
            </p>,
          );
        });
      } else {
        nodes.push(
          <pre
            key={`code-${i}`}
            className="bg-gray-800 text-white p-2 rounded text-xs overflow-x-auto my-2 font-mono"
          >
            {parts[i]}
          </pre>,
        );
      }
    }

    return <div>{nodes}</div>;
  }

  // URLs to anchors
  const urlified = pre.split(/(https?:\/\/[^\s)]+)/g).map((chunk, idx) => {
    if (/^https?:\/\//.test(chunk)) {
      return (
        <a
          key={idx}
          href={chunk}
          target="_blank"
          rel="noopener noreferrer"
          className="text-(--primary-light) underline"
        >
          {chunk}
        </a>
      );
    }
    // preserve line breaks
    return chunk.split(/\n/).map((line, li) => (
      <span key={`${idx}-${li}`}>
        {line}
        {li < chunk.split(/\n/).length - 1 ? <br /> : null}
      </span>
    ));
  });

  return (<div>{urlified}</div>) as unknown as JSX.Element;
}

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
              title={copied ? "Copied!" : "Copy message"}
              onClick={handleCopy}
              className="text-gray-400 hover:text-gray-800 opacity-0 group-hover:opacity-100 transition-all duration-200"
            >
              <CopyIcon className="w-3.5 h-3.5" />
            </button>
          ) : null}

          <p className="text-xs text-gray-400">
            {message.sender === "user" ? "You" : "Opotin"}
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
