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

export default function ConversationCard({ conv }: { conv: ConversationRow }) {
  const [open, setOpen] = useState(false);
  const [msgState, setMsgState] = useState<MessageState>({ status: "idle" });
  const bodyRef = useRef<HTMLDivElement>(null);

  const ratingColor = getChartColor(conv.rating as RatingItem["rating"]);
  const formattedDate = moment(conv.created_at).format("DD MMMM YYYY, HH:mm");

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
        className="overflow-hidden transition-all duration-300 ease-in-out"
        style={{ maxHeight: open ? "9999px" : "0px" }}
      >
        <div className="border-t border-(--primary)/10 px-5 py-4">
          {msgState.status === "idle" || msgState.status === "loading" ? (
            <div className="flex items-center gap-2 py-2 text-sm text-slate-500">
              <svg
                className="w-4 h-4 animate-spin text-(--primary)"
                viewBox="0 0 24 24"
                fill="none"
              >
                <circle
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeOpacity="0.25"
                />
                <path
                  d="M12 2a10 10 0 0 1 10 10"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
              Loading messages…
            </div>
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
