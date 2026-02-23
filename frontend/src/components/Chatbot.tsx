import React, { useEffect, useRef, useState, type JSX } from "react";
import {
  IoIosArrowUp as ArrowUpIcon,
  IoMdSend as SendIcon,
} from "react-icons/io";

type Message = {
  id: string;
  sender: "user" | "bot";
  text: string;
  ts: number;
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
      ts: Date.now(),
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
        ts: Date.now(),
      };
      setMessages((s) => [...s, reply]);
    }, 600);
  }

  function handleSend() {
    sendMessage(text);
    setText("");
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSend();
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
          {/* Header - visible when open */}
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
                className="flex-1 px-3 py-2 overflow-auto space-y-2 bg-gray-50"
              >
                {messages.length === 0 && (
                  <div className="text-xs text-gray-400 italic text-center mt-4">
                    No messages yet. Say hi!
                  </div>
                )}
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex ${m.sender === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[75%] px-3 py-2 rounded-lg text-sm ${
                        m.sender === "user"
                          ? "bg-(--primary) text-white"
                          : "bg-white border border-gray-200"
                      }`}
                    >
                      {m.text}
                    </div>
                  </div>
                ))}
              </div>

              <div className="px-3 py-2 border-t border-gray-200 bg-white">
                <div className="flex gap-2">
                  <input
                    className="flex-1 px-3 py-2 border border-gray-200 rounded hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-(--primary) text-sm"
                    placeholder="Type a message..."
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={onKeyDown}
                  />
                  <button
                    aria-label="Send"
                    onClick={handleSend}
                    className="pl-3 pr-2.5 py-2 rounded cursor-pointer bg-(--primary) text-white text-sm hover:opacity-90"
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
