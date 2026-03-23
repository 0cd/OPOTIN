import { type JSX, useEffect, useRef, useState } from "react";
import { IoClose as CloseIcon } from "react-icons/io5";

type Props = {
  conversationId: string | null;
  show: boolean;
  feedbackAlreadyGiven: boolean;
  onFeedbackSubmitted: () => void;
};

export default function GiveFeedback({
  conversationId,
  show,
  feedbackAlreadyGiven,
  onFeedbackSubmitted,
}: Props): JSX.Element {
  const [dismissed, setDismissed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showThankYou, setShowThankYou] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const thankYouTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setDismissed(false);
    setIsSubmitting(false);
    setShowThankYou(false);
    setHasSubmitted(feedbackAlreadyGiven);
    setErrorMessage(null);

    if (thankYouTimeoutRef.current) {
      clearTimeout(thankYouTimeoutRef.current);
      thankYouTimeoutRef.current = null;
    }
  }, [conversationId]);

  useEffect(() => {
    setHasSubmitted(feedbackAlreadyGiven);
  }, [feedbackAlreadyGiven]);

  useEffect(() => {
    return () => {
      if (thankYouTimeoutRef.current) {
        clearTimeout(thankYouTimeoutRef.current);
      }
    };
  }, []);

  const shouldShowPanel =
    !!conversationId &&
    !dismissed &&
    (showThankYou || (show && !hasSubmitted && !feedbackAlreadyGiven));

  async function submitRating(rating: number) {
    if (!conversationId || isSubmitting || hasSubmitted) {
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const response = await fetch(
        `http://localhost:3000/feedback/${conversationId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ rating }),
        },
      );

      if (!response.ok) {
        let serverMessage = "Failed to submit feedback.";
        try {
          const data = (await response.json()) as { error?: string };
          if (data?.error) {
            serverMessage = data.error;
          }
        } catch {
          // Keep fallback message if body is not valid JSON.
        }

        setErrorMessage(serverMessage);
        return;
      }

      setHasSubmitted(true);
      setShowThankYou(true);
      onFeedbackSubmitted();
      thankYouTimeoutRef.current = setTimeout(() => {
        setShowThankYou(false);
      }, 3000);
    } catch (error) {
      console.error("Error submitting feedback:", error);
      setErrorMessage("Unable to reach server. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      className={`flex flex-col gap-1.5 items-center border-t border-gray-200 overflow-hidden transition-all duration-300 ease-out ${
        shouldShowPanel
          ? "max-h-40 opacity-100 translate-y-0 p-2"
          : "max-h-0 opacity-0 translate-y-4 p-0 pointer-events-none"
      }`}
    >
      {showThankYou || hasSubmitted ? (
        <p className="text-sm text-(--primary) text-center">
          Thank you for your feedback!
        </p>
      ) : (
        <>
          <div className="relative w-full flex justify-center items-center">
            <p className="text-sm text-gray-700">
              How would you rate this response?
            </p>
            <button
              aria-label="Dismiss feedback"
              className="absolute right-0 p-0.5 rounded hover:bg-gray-100 transition-colors duration-150 cursor-pointer"
              onClick={() => setDismissed(true)}
              disabled={isSubmitting}
            >
              <CloseIcon size={16} className="text-gray-500" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((rating) => (
              <button
                key={rating}
                type="button"
                className="w-8 h-8 rounded border border-gray-300 text-sm font-medium text-gray-700 hover:border-(--primary) hover:text-white hover:bg-(--primary) transition-colors duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-default"
                onClick={() => submitRating(rating)}
                disabled={isSubmitting}
              >
                {rating}
              </button>
            ))}
          </div>

          {errorMessage ? (
            <p className="text-xs text-red-600 text-center">{errorMessage}</p>
          ) : null}
        </>
      )}
    </div>
  );
}
