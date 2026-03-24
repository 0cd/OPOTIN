import React, { useEffect, useRef, useState, type JSX } from "react";
import type { Message } from "../types";
import ChatHeader from "./ChatHeader";
import ChatMessage from "./ChatMessage";
import ChatInput from "./ChatInput";
import LoadingIndicator from "./LoadingIndicator";
import GiveFeedback from "./GiveFeedback";
import type { DirectLineConversation } from "../types";

const STORAGE_KEY = "opotin_chat_messages";
const CONVERSATION_STORAGE_KEY = "opotin_conversation";
const WATERMARK_STORAGE_KEY = "opotin_watermark";
const FEEDBACK_GIVEN_STORAGE_KEY = "opotin_feedback_given";
const AVATAR_URL =
  "https://api.dicebear.com/9.x/bottts/svg?baseColor=4e008e&mouth=smile02&texture[]&top=antenna,antennaCrooked&seed=Ryan";
const DEFAULT_BOT_REPLIES = new Set([
  "Hello! My name is Opotin and I am the TAMK Student Guide Assistant. I help TAMK students find information about studying, services, graduation, housing, wellbeing, and other student-related topics based on the TAMK Student Guide. How can I help you today?",
  "I'm sorry, I'm not sure how to help with that. Can you try rephrasing?",
  "Sorry, the response took too long. Please try again.",
]);

function uid() {
  return Math.random().toString(36).slice(2, 9);
}

export default function Chatbot(): JSX.Element {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>(() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      console.error("Failed to load messages", e);
      return [];
    }
  });
  const [text, setText] = useState("");
  const listRef = useRef<HTMLDivElement | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [isAtBottom, setIsAtBottom] = useState(true);

  // Ref mirror of conversation — always in sync, readable synchronously.
  // sendMessage reads this instead of the state variable to avoid the race
  // condition where state hasn't re-rendered yet after initializeConversation.
  const conversationRef = useRef<DirectLineConversation | null>(null);

  const [conversation, setConversation] =
    useState<DirectLineConversation | null>(() => {
      try {
        const raw = sessionStorage.getItem(CONVERSATION_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : null;
        conversationRef.current = parsed;
        return parsed;
      } catch (e) {
        console.error("Failed to load conversation", e);
        return null;
      }
    });

  const watermarkRef = useRef<string>(
    sessionStorage.getItem(WATERMARK_STORAGE_KEY) || "",
  );
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const responseTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [feedbackGivenByConversation, setFeedbackGivenByConversation] =
    useState<Record<string, boolean>>(() => {
      try {
        const raw = sessionStorage.getItem(FEEDBACK_GIVEN_STORAGE_KEY);
        return raw ? JSON.parse(raw) : {};
      } catch (e) {
        console.error("Failed to load feedback state", e);
        return {};
      }
    });

  // Incremented on every clearChat() — WebSocket callbacks capture this value
  // at creation time and bail out if it no longer matches, discarding stale replies.
  const sessionIdRef = useRef<number>(0);

  // Persist to sessionStorage on change
  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch (e) {
      console.error("Failed to save messages", e);
    }
    // scroll to bottom
    requestAnimationFrame(() => {
      if (listRef.current) {
        listRef.current.scrollTop = listRef.current.scrollHeight;
        setIsAtBottom(true);
      }
    });
  }, [messages]);

  // When opening the chat, ensure we scroll to the very bottom
  useEffect(() => {
    if (open) {
      // wait for the panel to expand and DOM to render
      requestAnimationFrame(() => {
        if (listRef.current) {
          listRef.current.scrollTop = listRef.current.scrollHeight;
          setIsAtBottom(true);
        }
      });
    }
  }, [open]);

  // Initialize conversation on mount
  useEffect(() => {
    initializeConversation();
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (responseTimeoutRef.current) {
        clearTimeout(responseTimeoutRef.current);
      }
    };
  }, []);

  // Connect to websocket when conversation is initialized
  useEffect(() => {
    if (conversation?.streamUrl) {
      connectWebSocket(conversation.streamUrl);
    }
  }, [conversation]);

  // Persist conversation to sessionStorage
  useEffect(() => {
    if (conversation) {
      try {
        sessionStorage.setItem(
          CONVERSATION_STORAGE_KEY,
          JSON.stringify(conversation),
        );
      } catch (e) {
        console.error("Failed to save conversation", e);
      }
    }
  }, [conversation]);

  // Persist feedback state to sessionStorage
  useEffect(() => {
    try {
      sessionStorage.setItem(
        FEEDBACK_GIVEN_STORAGE_KEY,
        JSON.stringify(feedbackGivenByConversation),
      );
    } catch (e) {
      console.error("Failed to save feedback state", e);
    }
  }, [feedbackGivenByConversation]);

  async function initializeConversation() {
    // Skip if conversation already exists in session storage
    const existingConversation = sessionStorage.getItem(
      CONVERSATION_STORAGE_KEY,
    );
    if (existingConversation) {
      return;
    }

    try {
      const response = await fetch(`http://localhost:3000/conversation`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(
          `Failed to initialize conversation: ${response.statusText}`,
        );
      }

      const data: DirectLineConversation = await response.json();
      conversationRef.current = data;
      setConversation(data);
    } catch (error) {
      console.error("Error initializing conversation:", error);
      // Retry after 5 seconds
      reconnectTimeoutRef.current = setTimeout(() => {
        initializeConversation();
      }, 5000);
    }
  }

  function handleScroll() {
    if (listRef.current) {
      const { scrollTop, clientHeight, scrollHeight } = listRef.current;
      const isBottom = scrollTop + clientHeight >= scrollHeight - 200;
      setIsAtBottom(isBottom);
    }
  }

  function scrollToBottom() {
    if (listRef.current) {
      listRef.current.scrollTo({
        top: listRef.current.scrollHeight,
        behavior: "smooth",
      });
      setIsAtBottom(true);
    }
  }

  function connectWebSocket(streamUrl: string) {
    // Capture the session ID at the time this WebSocket is created.
    // If clearChat() is called later, sessionIdRef.current will be incremented
    // and this socket's callbacks will silently discard any arriving messages.
    const sessionIdAtConnect = sessionIdRef.current;

    try {
      const ws = new WebSocket(streamUrl);
      wsRef.current = ws;

      ws.onmessage = (event) => {
        // Stale socket — session was reset while this message was in flight
        if (sessionIdRef.current !== sessionIdAtConnect) {
          return;
        }

        try {
          // Skip empty messages or non-JSON data
          if (!event.data || event.data.trim() === "") {
            return;
          }

          const data = JSON.parse(event.data);

          if (data.activities) {
            // Process incoming activities from the bot
            data.activities.forEach((activity: any) => {
              // Only show messages from the bot (not from the student)
              if (
                activity.from?.id !== "student" &&
                activity.type === "message" &&
                activity.text
              ) {
                // Clear the response timeout when we receive a bot message
                if (responseTimeoutRef.current) {
                  clearTimeout(responseTimeoutRef.current);
                  responseTimeoutRef.current = null;
                }

                // Check if we've already processed this message using watermark
                if (data.watermark && data.watermark > watermarkRef.current) {
                  watermarkRef.current = data.watermark;
                  try {
                    sessionStorage.setItem(
                      WATERMARK_STORAGE_KEY,
                      data.watermark,
                    );
                  } catch (e) {
                    console.error("Failed to save watermark", e);
                  }

                  const botMessage: Message = {
                    id: activity.id || uid(),
                    sender: "bot",
                    text: activity.text,
                    timestamp: activity.timestamp
                      ? new Date(activity.timestamp).getTime()
                      : Date.now(),
                  };

                  setMessages((prev) => {
                    // Avoid duplicates
                    if (prev.some((m) => m.id === botMessage.id)) {
                      return prev;
                    }
                    return [...prev, botMessage];
                  });

                  setIsTyping(false);
                }
              }
            });
          }
        } catch (error) {
          console.error("Error parsing WebSocket message:", error);
        }
      };

      ws.onerror = (error) => {
        console.error("WebSocket error:", error);
      };

      ws.onclose = () => {
        wsRef.current = null;
        // Only reconnect if this socket still belongs to the current session
        reconnectTimeoutRef.current = setTimeout(() => {
          if (
            sessionIdRef.current === sessionIdAtConnect &&
            conversationRef.current?.streamUrl
          ) {
            connectWebSocket(conversationRef.current.streamUrl);
          }
        }, 3000);
      };
    } catch (error) {
      console.error("Error connecting to WebSocket:", error);
    }
  }

  async function sendMessage(textToSend: string) {
    // Read from ref, not state — avoids the race where state hasn't updated
    // yet after initializeConversation resolves for first-time users
    if (!textToSend.trim() || !conversationRef.current) {
      if (!conversationRef.current) {
        console.error("Conversation not initialized");
      }
      return;
    }

    const userMessage: Message = {
      id: uid(),
      sender: "user",
      text: textToSend.trim(),
      timestamp: Date.now(),
    };
    setMessages((prev) => [...prev, userMessage]);

    setIsTyping(true);
    scrollToBottom();

    // Clear any existing timeout
    if (responseTimeoutRef.current) {
      clearTimeout(responseTimeoutRef.current);
    }

    // Set a 1-minute timeout for the response
    responseTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      const timeoutMessage: Message = {
        id: uid(),
        sender: "bot",
        text: "Sorry, the response took too long. Please try again.",
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, timeoutMessage]);
      responseTimeoutRef.current = null;
    }, 60000);

    try {
      const response = await fetch(
        `http://localhost:3000/conversation/${conversationRef.current!.conversationId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            text: textToSend.trim(),
            from: "student",
          }),
        },
      );

      if (!response.ok) {
        throw new Error(`Failed to send message: ${response.statusText}`);
      }
    } catch (error) {
      console.error("Error sending message:", error);
      setIsTyping(false);

      // Clear the response timeout on error
      if (responseTimeoutRef.current) {
        clearTimeout(responseTimeoutRef.current);
        responseTimeoutRef.current = null;
      }

      // Show error message to user
      const errorMessage: Message = {
        id: uid(),
        sender: "bot",
        text: "Sorry, I couldn't send your message. Please try again.",
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    }
  }

  function clearChat() {
    // Bump the session ID — all existing WebSocket callbacks will see a mismatch
    // and discard any in-flight replies from the previous conversation
    sessionIdRef.current += 1;

    // Hard-close the current WebSocket so no more messages arrive on it
    if (wsRef.current) {
      wsRef.current.onclose = null; // prevent the auto-reconnect from firing
      wsRef.current.close();
      wsRef.current = null;
    }

    // Cancel all pending timers
    if (responseTimeoutRef.current) {
      clearTimeout(responseTimeoutRef.current);
      responseTimeoutRef.current = null;
    }
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }

    // Reset all state and storage
    setMessages([]);
    setIsTyping(false);
    setConversation(null);
    setFeedbackGivenByConversation({});
    conversationRef.current = null;
    watermarkRef.current = "";
    sessionStorage.removeItem(STORAGE_KEY);
    sessionStorage.removeItem(CONVERSATION_STORAGE_KEY);
    sessionStorage.removeItem(WATERMARK_STORAGE_KEY);
    sessionStorage.removeItem(FEEDBACK_GIVEN_STORAGE_KEY);

    // Start a fresh conversation
    initializeConversation();
  }

  function handleSend() {
    sendMessage(text);
    setText("");
  }

  // Handle Enter to send, Shift+Enter to insert newline for textarea
  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  // ── Drag handle — swipe down to close ───────────────────────────────────
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const dragStartYRef = useRef<number | null>(null);
  const dragOffsetRef = useRef<number>(0);

  function onDragStart(clientY: number) {
    dragStartYRef.current = clientY;
    dragOffsetRef.current = 0;
    if (sheetRef.current) sheetRef.current.style.transition = "none";
  }

  function onDragMove(clientY: number) {
    if (dragStartYRef.current === null || !sheetRef.current) return;
    // Only allow dragging downward
    const delta = Math.max(0, clientY - dragStartYRef.current);
    dragOffsetRef.current = delta;
    sheetRef.current.style.transform = `translateY(${delta}px)`;
  }

  function onDragEnd() {
    if (dragStartYRef.current === null || !sheetRef.current) return;
    const delta = dragOffsetRef.current;
    dragStartYRef.current = null;
    dragOffsetRef.current = 0;

    // Re-enable transition before resolving
    sheetRef.current.style.transition = "";

    if (delta > 80) {
      // Dragged far enough — close. Clear inline transform; CSS open/close takes over.
      sheetRef.current.style.transform = "";
      setOpen(false);
    } else {
      // Not far enough — spring back
      sheetRef.current.style.transform = "";
    }
  }

  const handleDragHandlers = {
    onTouchStart: (e: React.TouchEvent) => onDragStart(e.touches[0].clientY),
    onTouchMove: (e: React.TouchEvent) => onDragMove(e.touches[0].clientY),
    onTouchEnd: onDragEnd,
    onMouseDown: (e: React.MouseEvent) => {
      e.preventDefault();
      onDragStart(e.clientY);
      const onMove = (ev: MouseEvent) => onDragMove(ev.clientY);
      const onUp = () => {
        onDragEnd();
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onUp);
      };
      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
    },
  };

  const hasNonDefaultBotReply = messages.some(
    (message) =>
      message.sender === "bot" && !DEFAULT_BOT_REPLIES.has(message.text.trim()),
  );
  const isFeedbackAlreadyGiven = !!(
    conversation?.conversationId &&
    feedbackGivenByConversation[conversation.conversationId]
  );

  function handleFeedbackSubmitted() {
    const conversationId = conversationRef.current?.conversationId;
    if (!conversationId) {
      return;
    }

    setFeedbackGivenByConversation((prev) => ({
      ...prev,
      [conversationId]: true,
    }));
  }

  const chatBody = (
    <>
      <div
        ref={listRef}
        onScroll={handleScroll}
        className="flex flex-col relative gap-3 flex-1 p-3 pr-2 overflow-auto bg-gray-50 chatbot-scrollbar"
      >
        {messages.length === 0 && (
          <p className="text-xs text-gray-400 text-center my-auto">
            No messages yet. Say hi!
          </p>
        )}
        {messages.map((message) => (
          <ChatMessage key={message.id} message={message} />
        ))}
        {isTyping && <LoadingIndicator />}
      </div>
      <GiveFeedback
        conversationId={conversation?.conversationId ?? null}
        show={hasNonDefaultBotReply}
        feedbackAlreadyGiven={isFeedbackAlreadyGiven}
        onFeedbackSubmitted={handleFeedbackSubmitted}
      />
      <ChatInput
        text={text}
        setText={setText}
        onSend={handleSend}
        onKeyDown={onKeyDown}
        isTyping={isTyping}
        scrollToBottom={scrollToBottom}
        isAtBottom={isAtBottom}
        isGiveFeedbackVisible={hasNonDefaultBotReply}
      />
    </>
  );

  return (
    <>
      {/* ── MOBILE ──────────────────────────────────────────────────────── */}

      {/* Backdrop */}
      <div
        onClick={() => setOpen(false)}
        className={`sm:hidden fixed inset-0 z-40 bg-black/35 transition-opacity duration-300 ${
          open
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
      />

      {/* FAB */}
      <button
        onClick={() => setOpen(!open)}
        aria-label={open ? "Close chat" : "Open chat"}
        className="sm:hidden fixed bottom-5 right-5 z-50 w-14 h-14 rounded-full bg-white shadow-xl flex items-center justify-center border-0 p-0 cursor-pointer active:scale-90 transition-transform duration-150"
      >
        <img
          src={AVATAR_URL}
          alt="Chatbot"
          draggable={false}
          className="w-10 h-10 rounded-full pointer-events-none select-none"
        />
      </button>

      {/* Bottom sheet */}
      <div
        ref={sheetRef}
        className={`sm:hidden fixed bottom-0 left-0 right-0 z-50 flex flex-col bg-white rounded-t-2xl overflow-hidden shadow-[0_-8px_40px_rgba(0,0,0,0.18)] transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] h-[57svh] min-h-85 ${
          open
            ? "translate-y-0 opacity-100 pointer-events-auto"
            : "translate-y-full opacity-0 pointer-events-none"
        }`}
        style={{ fontFamily: "var(--open-sans)" }}
      >
        {/* Drag handle — swipe down to close */}
        <div
          className="flex justify-center pt-4 pb-1 shrink-0 cursor-grab active:cursor-grabbing touch-none select-none"
          {...handleDragHandlers}
        >
          <div className="w-10 h-1 rounded-full bg-gray-300" />
        </div>

        <ChatHeader
          open={open}
          setOpen={setOpen}
          clearChat={clearChat}
          isMobile
        />
        {chatBody}
      </div>

      {/* ── DESKTOP ─────────────────────────────────────────────────────── */}
      <div className="hidden sm:block fixed bottom-0 right-4 z-50">
        <div
          className={`flex flex-col shadow-xl rounded-t-lg overflow-hidden bg-white border border-gray-200 transition-all duration-200 w-80 ${open ? "h-125" : "h-12"}`}
          style={{ fontFamily: "var(--open-sans)" }}
        >
          <ChatHeader open={open} setOpen={setOpen} clearChat={clearChat} />
          {open && chatBody}
        </div>
      </div>
    </>
  );
}
