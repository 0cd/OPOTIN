import { useEffect, useState } from "react";
import AdminChatMessage from "./AdminChatMessage";
import { useAdminToken } from "../context/AdminTokenContext";

type ConversationRow = {
  id: number;
  conversation_id: string;
  rating: number;
  [key: string]: unknown;
};

type Activity = {
  id?: string;
  from?: { id?: string; role?: string };
  text?: string;
  timestamp: number;
};

export default function ConversationsList() {
  const { adminToken } = useAdminToken();
  const [conversations, setConversations] = useState<ConversationRow[] | null>(
    null,
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // map conversation_id -> { loading, error, activities }
  const [messagesByConversation, setMessagesByConversation] = useState<
    Record<
      string,
      { loading: boolean; error?: string | null; activities?: Activity[] }
    >
  >({});

  useEffect(() => {
    if (!adminToken) return;
    setLoading(true);
    setError(null);

    fetch("/conversations", {
      method: "GET",
      headers: {
        "X-Admin-Token": adminToken,
      },
    })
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
      .then((rows) => setConversations(rows))
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : String(err)),
      )
      .finally(() => setLoading(false));
  }, [adminToken]);

  async function loadMessagesFor(conversation: ConversationRow) {
    const convId = conversation.conversation_id;
    if (!convId) return;
    // if already loaded or loading, skip
    if (
      messagesByConversation[convId]?.loading ||
      messagesByConversation[convId]?.activities
    )
      return;

    setMessagesByConversation((prev) => ({
      ...prev,
      [convId]: { loading: true, error: null },
    }));

    try {
      const res = await fetch(`/conversation/${encodeURIComponent(convId)}`);
      const payload = await res.json();
      if (!res.ok) {
        const msg =
          typeof payload === "object" && payload !== null && "error" in payload
            ? String((payload as { error?: unknown }).error ?? "")
            : "Failed to load conversation activities";
        throw new Error(msg);
      }

      // payload likely contains activities array
      const activities: Activity[] = Array.isArray(payload.activities)
        ? payload.activities
        : [];

      setMessagesByConversation((prev) => ({
        ...prev,
        [convId]: { loading: false, activities },
      }));
    } catch (err) {
      setMessagesByConversation((prev) => ({
        ...prev,
        [convId]: {
          loading: false,
          error: err instanceof Error ? err.message : String(err),
        },
      }));
    }
  }

  if (!adminToken) {
    return (
      <div className="max-w-323.75 mx-auto px-4 py-8">
        Please login with an admin token to view conversations.
      </div>
    );
  }

  if (loading)
    return (
      <div className="max-w-323.75 mx-auto px-4 py-8">
        Loading conversations…
      </div>
    );
  if (error)
    return (
      <div className="max-w-323.75 mx-auto px-4 py-8 text-red-600">
        Error: {error}
      </div>
    );
  if (!conversations || conversations.length === 0)
    return (
      <div className="max-w-323.75 mx-auto px-4 py-8">
        No conversations yet.
      </div>
    );

  const rated = conversations.filter(
    (c) => typeof c.rating === "number" && c.rating > 0,
  );
  if (rated.length === 0)
    return (
      <div className="max-w-323.75 mx-auto px-4 py-8">
        No rated conversations yet.
      </div>
    );

  return (
    <div className="max-w-323.75 mx-auto px-4 py-8">
      <h2 className="text-lg font-semibold mb-4">Rated conversations</h2>

      <div className="flex flex-col gap-4">
        {rated.map((conv) => {
          const convKey = conv.conversation_id;
          const state = messagesByConversation[convKey] || {
            loading: false,
            activities: undefined,
          };
          return (
            <details
              key={conv.id}
              className="bg-white border border-gray-200 rounded shadow-sm"
            >
              <summary className="cursor-pointer px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="text-xs text-gray-500">#{conv.id}</div>
                  <div className="text-sm font-medium">
                    {conv.conversation_id.slice(0, 12)}
                    {conv.conversation_id.length > 12 ? "…" : ""}
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-sm font-semibold">{conv.rating} / 5</div>
                  <div className="text-xs text-gray-400">Click to expand</div>
                </div>
              </summary>

              <div className="px-4 pb-4">
                <div className="pt-2">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="text-xs text-gray-500">
                      Conversation ID:
                    </div>
                    <div className="text-xs font-mono text-gray-700">
                      {conv.conversation_id}
                    </div>
                  </div>

                  <div className="mb-3">
                    <button
                      type="button"
                      onClick={() => loadMessagesFor(conv)}
                      className="text-sm px-3 py-1 bg-(--primary) text-white rounded"
                    >
                      Load messages
                    </button>
                  </div>

                  {state.loading ? (
                    <div>Loading messages…</div>
                  ) : state.error ? (
                    <div className="text-red-600">
                      Error loading messages: {state.error}
                    </div>
                  ) : state.activities && state.activities.length === 0 ? (
                    <div className="text-sm text-gray-500">
                      No messages returned from Direct Line for this
                      conversation.
                    </div>
                  ) : state.activities ? (
                    <div className="flex flex-col gap-3">
                      {state.activities.map((act) => {
                        // Map Direct Line activity to AdminChatMessage message
                        const sender =
                          act.from?.role === "user" ||
                          act.from?.id === "student" ||
                          act.from?.id === "user"
                            ? "user"
                            : "bot";
                        const timestamp = act.timestamp ?? undefined;
                        const text = String(act.text ?? "");

                        return (
                          <div key={act.id ?? Math.random()} className="py-1">
                            <AdminChatMessage
                              message={{
                                sender: sender as "user" | "bot",
                                text,
                                timestamp,
                              }}
                            />
                          </div>
                        );
                      })}
                    </div>
                  ) : null}
                </div>
              </div>
            </details>
          );
        })}
      </div>
    </div>
  );
}
