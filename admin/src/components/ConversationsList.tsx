import { useEffect, useState } from "react";
import { useAdminToken } from "../context/AdminTokenContext";
import type { ConversationRow } from "../types";
import ConversationCard from "./ConversationCard";

export default function ConversationsList() {
  const { adminToken } = useAdminToken();
  const [conversations, setConversations] = useState<ConversationRow[] | null>(
    null,
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!adminToken) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    setError(null);

    fetch("/conversations", { headers: { "X-Admin-Token": adminToken } })
      .then(async (res) => {
        const payload = await res.json();
        if (!res.ok) {
          const msg =
            typeof payload === "object" &&
            payload !== null &&
            "error" in payload
              ? String((payload as { error?: unknown }).error ?? "")
              : "Failed to load conversations";
          throw new Error(msg);
        }
        return payload as ConversationRow[];
      })
      .then(setConversations)
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : String(err)),
      )
      .finally(() => setLoading(false));
  }, [adminToken]);

  const rated =
    conversations?.filter(
      (c) => typeof c.rating === "number" && c.rating > 0,
    ) ?? [];

  return (
    <div className="max-w-323.75 mx-auto px-4 py-12">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-(--primary)">
          Rated conversations
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          Individual conversations that received a rating from the user.
        </p>
      </div>

      {!adminToken ? (
        <p className="text-sm text-slate-500">
          Please log in with an admin token to view conversations.
        </p>
      ) : loading ? (
        <p className="text-sm text-slate-500">Loading conversations…</p>
      ) : error ? (
        <p className="text-sm text-red-500">Error: {error}</p>
      ) : rated.length === 0 ? (
        <p className="text-sm text-slate-500">No rated conversations yet.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {rated.map((conv) => (
            <ConversationCard key={conv.id} conv={conv} />
          ))}
        </div>
      )}
    </div>
  );
}
