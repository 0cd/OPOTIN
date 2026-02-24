import { type JSX, type KeyboardEvent, useRef } from "react";
import { IoMdSend as SendIcon } from "react-icons/io";

type Props = {
  text: string;
  setText: (t: string) => void;
  onSend: () => void;
  onKeyDown: (e: KeyboardEvent<HTMLTextAreaElement>) => void;
  isTyping?: boolean;
};

export default function ChatInput({
  text,
  setText,
  onSend,
  onKeyDown,
  isTyping = false,
}: Props): JSX.Element {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleChange = (value: string) => {
    setText(value);

    const el = textareaRef.current;
    if (!el) return;

    el.style.height = "auto"; // reset
    const lineHeight = parseInt(window.getComputedStyle(el).lineHeight);
    const maxHeight = lineHeight * 4 + 12;
    if (el.scrollHeight > maxHeight) {
      el.style.height = maxHeight + "px";
      el.style.overflowY = "auto";
    } else {
      el.style.height = el.scrollHeight + "px";
      el.style.overflowY = "hidden";
    }
  };

  return (
    <div className="px-3 py-2 border-t border-gray-200 bg-white">
      <div className="flex items-center gap-2">
        <textarea
          ref={textareaRef}
          rows={1}
          className="flex-1 px-3 py-1.5 border border-gray-200 rounded hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-(--primary) text-sm resize-none overflow-y-hidden"
          placeholder="Type a message..."
          value={text}
          onChange={(e) => handleChange(e.target.value)}
          onKeyDown={(e) => {
            if (isTyping) return;
            onKeyDown(e);
          }}
          style={{ fontFamily: "var(--open-sans)" }}
        />
        <button
          aria-label="Send"
          onClick={() => {
            if (isTyping) return;
            onSend();
          }}
          disabled={text.trim() === "" || isTyping}
          className="h-fit pl-2.25 pr-1.75 py-2.25 transition-all duration-150 rounded cursor-pointer bg-(--primary) hover:bg-(--primary-light) text-white text-sm hover:opacity-90"
        >
          <SendIcon size={16} />
        </button>
      </div>
    </div>
  );
}
