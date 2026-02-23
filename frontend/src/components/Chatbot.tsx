import React, { useEffect, useRef, useState, type JSX } from "react";
import {
  IoIosArrowUp as ArrowUpIcon,
  IoMdSend as SendIcon,
} from "react-icons/io";
import moment from "moment";

type Message = {
  id: string;
  sender: "user" | "bot";
  text: string;
  timestamp: number;
};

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
    }, 600);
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
      return "";
    }
  }

  return (
    <div className="fixed bottom-0 right-4 z-50">
      <div className="flex items-end">
        {/* Chat window */}
        <div
          className={`flex flex-col shadow-lg rounded-t-lg overflow-hidden bg-white border border-gray-200 transition-all duration-200 w-80 ${
            open ? "h-96" : "h-12"
          }`}
          style={{ fontFamily: "var(--open-sans)" }}
        >
          {/* Styles for animations */}
          <style>{`
            .opotin-message-appear { animation: opotin-fadeInUp 220ms ease; }
            @keyframes opotin-fadeInUp { from { opacity: 0; transform: translateY(6px); } to { opacity:1; transform: translateY(0);} }
          `}</style>

          {/* Header */}
          <div className={`flex items-center justify-between px-3 py-2`}>
            <div className="flex items-center gap-2">
              <img
                src="https://api.dicebear.com/9.x/bottts/svg?baseColor=4e008e&mouth=smile02&texture[]&top=antenna,antennaCrooked&seed=Ryan"
                alt="Chatbot Avatar"
                className="w-8 h-8 rounded-full"
              />
              <h1 className="font-semibold text-sm">Chatbot</h1>
            </div>
            <div className="flex items-center gap-2">
              <button
                aria-label={open ? "Minimize" : "Maximize"}
                className="text-sm p-2 rounded hover:bg-gray-100 cursor-pointer"
                onClick={() => setOpen(!open)}
              >
                <ArrowUpIcon
                  size={16}
                  className={`${open ? "rotate-180" : ""} transition-transform duration-300 ease-in-out`}
                />
              </button>
            </div>
          </div>

          {/* Messages + input when open */}
          {open && (
            <>
              <div
                ref={listRef}
                className="flex flex-col gap-2 flex-1 px-3 py-2 overflow-auto bg-gray-50"
              >
                {messages.length === 0 && (
                  <p className="text-xs text-gray-400 italic text-center mt-[40%]">
                    No messages yet. Say hi!
                  </p>
                )}

                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[85%] px-3 py-2 flex flex-col gap-1 rounded-lg text-sm opotin-message-appear ${
                        message.sender === "user"
                          ? "bg-(--primary) text-white"
                          : "bg-white border border-gray-200"
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{message.text}</p>
                      <p
                        className={`text-[10px] ${message.sender === "user" ? "text-gray-300" : "text-gray-400"} ${message.sender === "user" ? "text-right" : "text-left"}`}
                      >
                        {formatTimestamp(message.timestamp)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="px-3 py-2 border-t border-gray-200 bg-white">
                <div className="flex items-center gap-2">
                  <textarea
                    rows={2}
                    className="flex-1 px-3 py-2 border border-gray-200 rounded hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-(--primary) text-sm resize-none"
                    placeholder="Type a message..."
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={onKeyDown}
                  />
                  <button
                    aria-label="Send"
                    onClick={handleSend}
                    className="h-fit pl-3 pr-2.5 py-3 rounded cursor-pointer bg-(--primary) text-white text-sm hover:opacity-90"
                  >
                    <SendIcon size={16} />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
