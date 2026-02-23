import { type JSX, type KeyboardEvent } from "react";
import { IoMdSend as SendIcon } from "react-icons/io";

type Props = {
  text: string;
  setText: (t: string) => void;
  onSend: () => void;
  onKeyDown: (e: KeyboardEvent<HTMLTextAreaElement>) => void;
  isLoading?: boolean;
};

export default function ChatInput({
  text,
  setText,
  onSend,
  onKeyDown,
  isLoading = false,
}: Props): JSX.Element {
  return (
    <div className="px-3 py-2 border-t border-gray-200 bg-white">
      <div className="flex items-center gap-2">
        <textarea
          rows={2}
          className="flex-1 px-3 py-2 border border-gray-200 rounded hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-(--primary) text-sm resize-none"
          placeholder="Type a message..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKeyDown}
        />
        <button
          aria-label="Send"
          onClick={onSend}
          disabled={text.trim() === "" || isLoading}
          className="h-fit pl-3 pr-2.5 py-3 rounded cursor-pointer bg-(--primary) text-white text-sm hover:opacity-90"
        >
          <SendIcon size={16} />
        </button>
      </div>
    </div>
  );
}
