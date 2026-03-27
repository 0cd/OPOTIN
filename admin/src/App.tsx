import "./global.css";

import { useCallback, useEffect, useState } from "react";
import AdminTokenForm from "./components/AdminTokenForm";
import { AdminTokenProvider, useAdminToken } from "./context/AdminTokenContext";
import StatisticsDashboard from "./components/StatisticsDashboard";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import type { FeedbackResponse, ConversationRow } from "./types";
import ConversationsList from "./components/ConversationsList";

const EMPTY_COUNTS = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } as const;
function parseFeedbackResponse(raw: unknown): FeedbackResponse {
  if (typeof raw !== "object" || raw === null) {
    throw new Error("Unexpected response format from server");
  }

  const response = raw as Partial<FeedbackResponse>;
  const counts = response.counts ?? EMPTY_COUNTS;

  return {
    counts: {
      0: Number(counts[0] ?? 0),
      1: Number(counts[1] ?? 0),
      2: Number(counts[2] ?? 0),
      3: Number(counts[3] ?? 0),
      4: Number(counts[4] ?? 0),
      5: Number(counts[5] ?? 0),
    },
    average: Number(response.average ?? 0),
  };
}

function AdminDashboardApp() {
  const { adminToken, setAdminToken } = useAdminToken();
  const [feedback, setFeedback] = useState<FeedbackResponse | null>(null);
  const [conversations, setConversations] = useState<ConversationRow[] | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [tab, setTab] = useState<"overview" | "conversations">("overview");

  const loadFeedback = useCallback(async (token: string) => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const [feedbackResponse, conversationsResponse] = await Promise.all([
        fetch("http://localhost:3000/feedback", {
          headers: { "X-Admin-Token": token },
        }),
        fetch("/conversations", {
          headers: { "X-Admin-Token": token },
        }),
      ]);

      const feedbackPayload = (await feedbackResponse.json()) as unknown;
      const conversationsPayload =
        (await conversationsResponse.json()) as unknown;

      if (!feedbackResponse.ok) {
        const message =
          typeof feedbackPayload === "object" &&
          feedbackPayload !== null &&
          "error" in feedbackPayload &&
          typeof feedbackPayload.error === "string"
            ? feedbackPayload.error
            : "Failed to load feedback statistics";
        throw new Error(message);
      }

      if (!conversationsResponse.ok) {
        const message =
          typeof conversationsPayload === "object" &&
          conversationsPayload !== null &&
          "error" in conversationsPayload &&
          typeof conversationsPayload.error === "string"
            ? conversationsPayload.error
            : "Failed to load conversations";
        throw new Error(message);
      }

      setFeedback(parseFeedbackResponse(feedbackPayload));
      setConversations(conversationsPayload as ConversationRow[]);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to load feedback statistics";
      setFeedback(null);
      setConversations(null);
      setErrorMessage(message);
      throw new Error(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // When the user submits a token, try loading feedback first. Only persist the
  // token if the request succeeds to avoid storing invalid tokens.
  const handleTokenSubmit = async (token: string) => {
    await loadFeedback(token);
    setAdminToken(token);
  };

  // If a token is already present (from sessionStorage) try to load feedback
  // automatically on mount / token change. Only attempt when we don't already
  // have feedback to avoid unnecessary reloads.
  useEffect(() => {
    if (!adminToken || feedback) return;

    // fire-and-forget; errors will set errorMessage inside loadFeedback
    void loadFeedback(adminToken);
  }, [adminToken, feedback, loadFeedback]);

  const handleRefresh = async () => {
    if (!adminToken) {
      return;
    }

    await loadFeedback(adminToken);
  };

  return (
    <div className="min-h-screen w-full font-(--open-sans)">
      <Navbar
        isLoading={isLoading}
        onRefresh={handleRefresh}
        isLoggedIn={!!adminToken && !!feedback}
        tab={tab}
        onTabChange={setTab}
      />

      {!adminToken || !feedback ? (
        <AdminTokenForm
          onSubmitToken={handleTokenSubmit}
          isLoading={isLoading}
          errorMessage={errorMessage}
        />
      ) : (
        <>
          {tab === "overview" ? (
            <StatisticsDashboard feedback={feedback} />
          ) : null}

          {tab === "conversations" ? (
            <ConversationsList conversations={conversations} />
          ) : null}
        </>
      )}

      <Footer />
    </div>
  );
}

function App() {
  return (
    <AdminTokenProvider>
      <AdminDashboardApp />
    </AdminTokenProvider>
  );
}

export default App;
