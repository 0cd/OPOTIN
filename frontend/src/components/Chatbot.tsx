import React, { useEffect, useRef, useState, type JSX } from "react";
import moment from "moment";
import type { Message } from "../types/types";
import ChatHeader from "./ChatHeader";
import ChatMessage from "./ChatMessage";
import ChatInput from "./ChatInput";
import LoadingIndicator from "./LoadingIndicator";

const STORAGE_KEY = "opotin_chat_messages";

function uid() {
  return Math.random().toString(36).slice(2, 9);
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

  // (messages are loaded lazily from localStorage in the useState initializer)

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

  // Placeholder websocket setup (not connected) to keep shape for future use
  useEffect(() => {
    // Example: wsRef.current = new WebSocket("wss://example.com/socket");
    // Add event handlers here when ready.
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, []);

  function sendMessage(textToSend: string) {
    if (!textToSend.trim()) return;
    const m: Message = {
      id: uid(),
      sender: "user",
      text: textToSend.trim(),
      timestamp: Date.now(),
    };
    setMessages((s) => [...s, m]);

    // show typing indicator while bot 'thinks'
    setIsTyping(true);

    const delay = 2000;

    // Example place to send via websocket in the future:
    // if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
    //   wsRef.current.send(JSON.stringify({ type: 'message', payload: m }));
    // }

    // For demo, echo a bot reply after a short delay
    setTimeout(() => {
      const reply: Message = {
        id: uid(),
        sender: "bot",
        text: "This is a local echo — websocket wiring can be added later.",
        timestamp: Date.now(),
      };
      setMessages((s) => [...s, reply]);
      setIsTyping(false);
    }, delay);
  }

  function clearChat() {
    setMessages([]);
    localStorage.removeItem(STORAGE_KEY);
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

  function formatTimestamp(timestamp: number) {
    try {
      return moment(timestamp).format("HH:mm");
    } catch {
      return "Invalid time";
    }
  }

  return (
    <div className="fixed bottom-0 right-4 z-50">
      <div className="flex items-end">
        {/* Chat window */}
        <div
          className={`flex flex-col shadow-xl rounded-t-lg overflow-hidden bg-white border border-gray-200 transition-all duration-200 w-80 ${
            open ? "h-96" : "h-12"
          }`}
          style={{ fontFamily: "var(--open-sans)" }}
        >
          <ChatHeader open={open} setOpen={setOpen} clearChat={clearChat} />

          {/* Messages and input*/}
          {open && (
            <>
              <div
                ref={listRef}
                className="flex flex-col relative gap-2 flex-1 px-3 py-2 overflow-auto bg-gray-50"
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
                    formatTimestamp={formatTimestamp}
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
