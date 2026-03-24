import { type JSX, type KeyboardEvent, useEffect, useRef } from "react";
import { IoMdSend as SendIcon } from "react-icons/io";
import ScrollToBottomButton from "./ScrollToBottomButton";

type Props = {
  text: string;
  setText: (t: string) => void;
  onSend: () => void;
  onKeyDown: (e: KeyboardEvent<HTMLTextAreaElement>) => void;
  isTyping?: boolean;
  scrollToBottom: () => void;
  isAtBottom: boolean;
  isGiveFeedbackVisible?: boolean;
};

export default function ChatInput({
  text,
  setText,
  onSend,
  onKeyDown,
  isTyping = false,
  scrollToBottom,
  isAtBottom,
  isGiveFeedbackVisible = false,
}: Props): JSX.Element {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    const lineHeight = parseInt(window.getComputedStyle(el).lineHeight);
    const maxHeight = lineHeight * 4 + 12;
    if (el.scrollHeight > maxHeight) {
      el.style.height = maxHeight + "px";
      el.style.overflowY = "auto";
    } else {
      el.style.height = el.scrollHeight + "px";
      el.style.overflowY = "hidden";
    }
  }, [text]);

  return (
    <div className="px-3 relative py-2 border-t border-gray-200 bg-white">
      <ScrollToBottomButton
        onClick={scrollToBottom}
        isActive={!isAtBottom}
        isGiveFeedbackVisible={isGiveFeedbackVisible}
      />

      <div className="flex items-center gap-2">
        <textarea
          name="Message Input"
          ref={textareaRef}
          rows={1}
          className="flex-1 px-3 py-2 border transition-all duration-150 border-gray-200 rounded hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-(--primary) text-sm resize-none overflow-y-hidden"
          placeholder="Type a message..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (isTyping) return;
            onKeyDown(e);
          }}
          style={{ fontFamily: "var(--open-sans)" }}
        />
        <button
          name="Send Message"
          aria-label="Send Message"
          onClick={() => {
            if (isTyping) return;
            onSend();
          }}
          disabled={text.trim() === "" || isTyping}
          /* Slightly larger touch target on mobile */
          className="h-fit pl-2.5 pr-2 py-2.5 sm:pl-2.5 sm:pr-1.5 sm:py-2 transition-colors duration-150 rounded cursor-pointer bg-(--primary) hover:bg-(--primary-light) disabled:bg-gray-400 disabled:pointer-events-none disabled:cursor-default text-white text-sm"
        >
          <SendIcon size={16} />
        </button>
      </div>
    </div>
  );
}
