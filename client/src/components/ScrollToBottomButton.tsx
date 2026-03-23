import { type JSX } from "react";
import { IoMdArrowDown as ArrowDownIcon } from "react-icons/io";

interface ScrollToBottomButtonProps {
  onClick: () => void;
  isActive?: boolean;
  isGiveFeedbackVisible?: boolean;
}

export default function ScrollToBottomButton({
  onClick,
  isActive,
  isGiveFeedbackVisible = false,
}: ScrollToBottomButtonProps): JSX.Element {
  return (
    <button
      onClick={onClick}
      className={`absolute ${isActive ? "cursor-pointer" : "cursor-default"} ${!isActive && "pointer-events-none"} ${isGiveFeedbackVisible ? "-top-31.25" : "-top-12.5"} right-4 bg-white/50 transition-all duration-200 rounded-full p-2 shadow-lg hover:bg-white hover:shadow-xl z-40 ${isActive ? "opacity-100" : "opacity-0 translate-x-4 scale-50"}`}
      title="Scroll to bottom"
      aria-label="Scroll to bottom"
    >
      <ArrowDownIcon size={20} className="text-gray-800" />
    </button>
  );
}
