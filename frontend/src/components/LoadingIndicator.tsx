import type { JSX } from "react";

export default function LoadingIndicator(): JSX.Element {
  return (
    <div className="flex justify-start">
      <style>
        {`
          @keyframes loading-bounce { 0% { transform: translateY(1px); opacity: 0.4 } 40% { transform: translateY(-3px); opacity: 1 } 100% { transform: translateY(1px); opacity: 0.4 } }
        `}
      </style>

      <div className="bg-white border border-gray-200 rounded-full px-2 py-1 mt-1">
        <div className="flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-(--primary-light) animate-[loading-bounce_1000ms_infinite]" />
          <span
            className="w-1.5 h-1.5 rounded-full bg-(--primary-light) animate-[loading-bounce_1000ms_infinite]"
            style={{ animationDelay: "150ms" }}
          />
          <span
            className="w-1.5 h-1.5 rounded-full bg-(--primary-light) animate-[loading-bounce_1000ms_infinite]"
            style={{ animationDelay: "300ms" }}
          />
        </div>
      </div>
    </div>
  );
}
