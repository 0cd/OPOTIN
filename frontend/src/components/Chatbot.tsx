import React, { useEffect, useRef, useState, type JSX } from "react";
import type { Message } from "../types";
import ChatHeader from "./ChatHeader";
import ChatMessage from "./ChatMessage";
import ChatInput from "./ChatInput";
import LoadingIndicator from "./LoadingIndicator";
import { formatMessageTimestamp } from "../utils/formatMessageTimestamp";

const STORAGE_KEY = "opotin_chat_messages";
const SERVER_URL = "http://localhost:3000";

function uid() {
  return Math.random().toString(36).slice(2, 9);
}

interface DirectLineConversation {
  conversationId: string;
  token: string;
  streamUrl?: string;
}

export default function Chatbot(): JSX.Element {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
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
  const [conversation, setConversation] =
    useState<DirectLineConversation | null>(null);
  const watermarkRef = useRef<string>("");
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

  // Persist to localStorage on change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch (e) {
      console.error("Failed to save messages", e);
    }
    // scroll to bottom
    requestAnimationFrame(() => {
      if (listRef.current) {
        listRef.current.scrollTop = listRef.current.scrollHeight;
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
    };
  }, []);

  // Connect to websocket when conversation is initialized
  useEffect(() => {
    if (conversation?.streamUrl) {
      connectWebSocket(conversation.streamUrl);
    }
  }, [conversation]);

  async function initializeConversation() {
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
      console.log("Conversation initialized:", data.conversationId);
    } catch (error) {
      console.error("Error initializing conversation:", error);
      // Retry after 5 seconds
      reconnectTimeoutRef.current = setTimeout(() => {
        initializeConversation();
      }, 5000);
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
                // Check if we've already processed this message using watermark
                if (data.watermark && data.watermark > watermarkRef.current) {
                  watermarkRef.current = data.watermark;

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
        console.log("WebSocket disconnected");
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

    // Show typing indicator
    setIsTyping(true);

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

      // The response will come via WebSocket, so we don't need to process the response here
      console.log("Message sent successfully");
    } catch (error) {
      console.error("Error sending message:", error);
      setIsTyping(false);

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
    localStorage.removeItem(STORAGE_KEY);
    // Reinitialize conversation to start fresh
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
                className="flex flex-col relative gap-2 flex-1 p-3 overflow-auto bg-gray-50"
              >
                {messages.length === 0 && (
                  <p className="text-xs text-gray-400 text-center my-auto">
                    No messages yet. Say hi!
                  </p>
                )}

                {messages.map((message) => (
                  <ChatMessage
                    key={message.id}
                    message={message}
                    formatTimestamp={formatMessageTimestamp}
                  />
                ))}

                {isTyping && <LoadingIndicator />}
              </div>

              <ChatInput
                text={text}
                setText={setText}
                onSend={handleSend}
                onKeyDown={onKeyDown}
                isLoading={isTyping}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
