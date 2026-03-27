import { useState } from "react";
import type { ConversationRow } from "../types";
import ConversationCard from "./ConversationCard";

export default function ConversationsList({
  conversations,
}: {
  conversations: ConversationRow[] | null;
}) {
  const [sortBy, setSortBy] = useState<
    "date_desc" | "date_asc" | "rating_desc" | "rating_asc"
  >("date_desc");

  const rated =
    conversations?.filter(
      (c) => typeof c.rating === "number" && c.rating > 0,
    ) ?? [];

  const sorted = [...rated].sort((a, b) => {
    switch (sortBy) {
      case "date_desc":
        return (
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
      case "date_asc":
        return (
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        );
      case "rating_desc":
        return (b.rating ?? 0) - (a.rating ?? 0);
      case "rating_asc":
        return (a.rating ?? 0) - (b.rating ?? 0);
      default:
        return 0;
    }
  });

  return (
    <div className="max-w-323.75 mx-auto px-4 py-12">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-(--primary)">
            Rated conversations
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Individual conversations that received a rating from the user.
          </p>
        </div>

        {/* Sort dropdown */}
        <div className="flex items-center gap-3 self-start sm:self-auto">
          <p className="text-sm text-slate-600">Sort by</p>

          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(
                  e.target.value as
                    | "date_desc"
                    | "date_asc"
                    | "rating_desc"
                    | "rating_asc",
                )
              }
              className="appearance-none min-w-37 pl-3 pr-9 py-2 text-sm
               bg-white border border-(--primary)/10 rounded-md
               text-slate-600 shadow-sm cursor-pointer outline-none
               hover:border-(--primary)/25 hover:text-slate-800
               focus:border-(--primary)/40 focus:ring-2 focus:ring-(--primary)/10
               transition-all duration-150"
            >
              <option value="date_desc">Date (Newest first)</option>
              <option value="date_asc">Date (Oldest first)</option>
              <option value="rating_desc">Rating (Highest first)</option>
              <option value="rating_asc">Rating (Lowest first)</option>
            </select>

            {/* Chevron */}
            <svg
              className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 6l4 4 4-4" />
            </svg>
          </div>
        </div>
      </div>

      {rated.length === 0 ? (
        <p className="text-sm text-slate-500">No rated conversations yet</p>
      ) : (
        <div className="flex flex-col gap-3">
          {sorted.map((conv) => (
            <ConversationCard key={conv.id} conv={conv} />
          ))}
        </div>
      )}
    </div>
  );
}
