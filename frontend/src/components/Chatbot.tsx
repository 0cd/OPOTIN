import React, { useEffect, useRef, useState, type JSX } from "react";
import type { Message } from "../types";
import ChatHeader from "./ChatHeader";
import ChatMessage from "./ChatMessage";
import ChatInput from "./ChatInput";
import LoadingIndicator from "./LoadingIndicator";
import type { DirectLineConversation } from "../types";

const STORAGE_KEY = "opotin_chat_messages";
const CONVERSATION_STORAGE_KEY = "opotin_conversation";
const WATERMARK_STORAGE_KEY = "opotin_watermark";
const SERVER_URL = "http://localhost:3000";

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
  const [conversation, setConversation] =
    useState<DirectLineConversation | null>(() => {
      try {
        const raw = sessionStorage.getItem(CONVERSATION_STORAGE_KEY);
        return raw ? JSON.parse(raw) : null;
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

  async function initializeConversation() {
    // Skip if conversation already exists in session storage
    const existingConversation = sessionStorage.getItem(
      CONVERSATION_STORAGE_KEY,
    );
    if (existingConversation) {
      return;
    }

    try {
      const response = await fetch(`${SERVER_URL}/conversation`, {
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
      // Check if scrolled to bottom (with 20px threshold for rounding errors)
      const isBottom = scrollTop + clientHeight >= scrollHeight - 20;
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
    try {
      const ws = new WebSocket(streamUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log("WebSocket connected");
      };

      ws.onmessage = (event) => {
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
        // Attempt to reconnect after 3 seconds
        reconnectTimeoutRef.current = setTimeout(() => {
          if (conversation?.streamUrl) {
            connectWebSocket(conversation.streamUrl);
          }
        }, 3000);
      };
    } catch (error) {
      console.error("Error connecting to WebSocket:", error);
    }
  }

  async function sendMessage(textToSend: string) {
    if (!textToSend.trim() || !conversation) {
      if (!conversation) {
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

    // Show typing indicator and scroll to bottom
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
    }, 60000); // 1 minute in milliseconds

    try {
      const response = await fetch(
        `${SERVER_URL}/conversation/${conversation.conversationId}`,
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
    setMessages([]);
    setConversation(null);
    watermarkRef.current = "";
    sessionStorage.removeItem(STORAGE_KEY);
    sessionStorage.removeItem(CONVERSATION_STORAGE_KEY);
    sessionStorage.removeItem(WATERMARK_STORAGE_KEY);
    // Clear any pending timeouts
    if (responseTimeoutRef.current) {
      clearTimeout(responseTimeoutRef.current);
      responseTimeoutRef.current = null;
    }
    // Reinitialize conversation to start fresh
    initializeConversation();
    setIsTyping(false);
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

  return (
    <div className="fixed bottom-0 right-4 z-50">
      <div className="flex items-end">
        {/* Chat window */}
        <div
          className={`flex flex-col shadow-xl rounded-t-lg overflow-hidden bg-white border border-gray-200 transition-all duration-200 w-80 ${
            open ? "h-125" : "h-12"
          }`}
          style={{ fontFamily: "var(--open-sans)" }}
        >
          <ChatHeader open={open} setOpen={setOpen} clearChat={clearChat} />

          {/* Messages and input*/}
          {open && (
            <>
              <div
                ref={listRef}
                onScroll={handleScroll}
                className="flex flex-col relative gap-2 flex-1 p-3 pr-2 overflow-auto bg-gray-50 chatbot-scrollbar"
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

              <ChatInput
                text={text}
                setText={setText}
                onSend={handleSend}
                onKeyDown={onKeyDown}
                isTyping={isTyping}
                scrollToBottom={scrollToBottom}
                isAtBottom={isAtBottom}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
