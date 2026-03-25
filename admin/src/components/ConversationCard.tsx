import { useState, useRef } from "react";
import AdminChatMessage from "./AdminChatMessage";
import { getChartColor } from "../utils/getChartColor";
import type {
  Activity,
  RatingItem,
  ConversationRow,
  MessageState,
} from "../types";
import moment from "moment";

// Fixed alternating pattern so widths don't re-randomize on re-render
const SKELETON_PATTERN: Array<{ align: "left" | "right"; width: number }> = [
  { align: "right", width: 260 },
  { align: "left", width: 180 },
  { align: "right", width: 320 },
  { align: "left", width: 140 },
  { align: "right", width: 280 },
];

function MessagesSkeleton() {
  return (
    <div className="flex flex-col gap-4 py-1">
      {SKELETON_PATTERN.map((item, i) => (
        <div
          key={i}
          className={`flex ${item.align === "right" ? "justify-end" : "justify-start"}`}
        >
          <div
            className={`flex flex-col gap-1.5 ${item.align === "right" ? "items-end" : "items-start"}`}
          >
            {/* Sender label */}
            <div className="w-8 h-2 rounded-full bg-slate-200 animate-pulse" />
            {/* Bubble */}
            <div
              className="h-9 rounded-lg animate-pulse"
              style={{
                width: item.width,
                background:
                  item.align === "right"
                    ? "color-mix(in srgb, var(--primary) 20%, transparent)"
                    : "#f1f5f9",
                animationDelay: `${i * 80}ms`,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function ConversationCard({ conv }: { conv: ConversationRow }) {
  const [open, setOpen] = useState(false);
  const [msgState, setMsgState] = useState<MessageState>({ status: "idle" });
  const bodyRef = useRef<HTMLDivElement>(null);

  const ratingColor = getChartColor(conv.rating as RatingItem["rating"]);
  const formattedDate = moment
    .utc(conv.created_at)
    .local()
    .format("DD MMMM YYYY, HH:mm");

  async function loadMessages() {
    if (msgState.status === "loading" || msgState.status === "loaded") return;
    setMsgState({ status: "loading" });
    try {
      const res = await fetch(
        `/conversation/${encodeURIComponent(conv.conversation_id)}`,
      );
      const payload = await res.json();
      if (!res.ok) {
        const msg =
          typeof payload === "object" && payload !== null && "error" in payload
            ? String((payload as { error?: unknown }).error ?? "")
            : "Failed to load conversation";
        throw new Error(msg);
      }
      const activities: Activity[] = Array.isArray(payload.activities)
        ? payload.activities
        : [];
      setMsgState({ status: "loaded", activities });
    } catch (err) {
      setMsgState({
        status: "error",
        message: err instanceof Error ? err.message : String(err),
      });
    }
  }

  function toggle() {
    const opening = !open;
    setOpen(opening);
    if (opening) loadMessages();
  }

  return (
    <div className="bg-white border border-(--primary)/10 shadow-xl overflow-hidden">
      {/* Summary row */}
      <button
        type="button"
        onClick={toggle}
        className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-slate-50/60 transition-colors duration-150 cursor-pointer"
      >
        <div className="flex items-center gap-4 min-w-0">
          {/* Rating badge */}
          <span
            className="shrink-0 inline-flex items-center justify-center w-10 h-10 rounded-full text-white text-sm font-bold"
            style={{ backgroundColor: ratingColor }}
          >
            {conv.rating}/5
          </span>

          <div className="min-w-0">
            <p className="text-sm font-semibold text-(--primary) truncate">
              {formattedDate}
            </p>
            <p className="text-xs text-slate-400 font-mono mt-0.5 truncate">
              {conv.conversation_id}
            </p>
          </div>
        </div>

        {/* Chevron */}
        <svg
          className="shrink-0 w-4 h-4 text-slate-400 transition-transform duration-200 ml-4"
          style={{ transform: open ? "rotate(180deg)" : "rotate(0deg)" }}
          viewBox="0 0 16 16"
          fill="none"
        >
          <path
            d="M4 6l4 4 4-4"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {/* Expandable body */}
      <div
        ref={bodyRef}
        className="chatbot-scrollbaroverflow-hidden transition-all duration-300 ease-in-out border-t border-(--primary)/10"
        style={{
          maxHeight: open ? "500px" : "0px",
          overflowY: open ? "auto" : "hidden",
        }}
      >
        <div className="px-5 py-4 max-w-120 mx-auto">
          {msgState.status === "idle" || msgState.status === "loading" ? (
            <MessagesSkeleton />
          ) : msgState.status === "error" ? (
            <p className="text-sm text-red-500 py-2">{msgState.message}</p>
          ) : msgState.activities.length === 0 ? (
            <p className="text-sm text-slate-400 py-2">
              No messages found for this conversation.
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {msgState.activities.map((act) => {
                const sender =
                  act.from?.role === "user" ||
                  act.from?.id === "student" ||
                  act.from?.id === "user"
                    ? "user"
                    : "bot";
                return (
                  <AdminChatMessage
                    key={act.id ?? act.timestamp}
                    message={{
                      sender: sender as "user" | "bot",
                      text: String(act.text ?? ""),
                      timestamp: act.timestamp,
                    }}
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
