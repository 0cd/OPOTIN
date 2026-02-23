import { type JSX } from "react";

export default function Hero(): JSX.Element {
  return (
    <div className="min-h-screen text-gray-900">
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(ellipse_at_top_left,var(--tw-gradient-stops))] from-purple-200 to-transparent" />

        <div className="max-w-6xl mx-auto px-6 py-24 lg:py-36 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <h1 className="text-5xl sm:text-6xl font-extrabold leading-tight text-transparent bg-clip-text bg-linear-to-br from-purple-700 to-(--primary)">
                Smart chat UI for fast prototyping
              </h1>

              <p className="mt-6 text-lg text-gray-500 max-w-2xl">
                Opotin is a lightweight, local-first chat interface you can plug
                into any project. It focuses on intuitive UX — animated
                messages, typing indicators, and persistent local conversations
                so you can iterate quickly without a backend.
              </p>

              <div className="mt-8 flex flex-col sm:flex-row gap-3">
                <a
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-(--primary) text-white font-medium shadow hover:brightness-105"
                  href="#"
                >
                  Try chat
                </a>
                <a
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-md border border-purple-200 text-(--primary) bg-white hover:bg-purple-50"
                  href="#"
                >
                  Documentation
                </a>
              </div>

              <div className="mt-10 flex gap-4 items-center">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-purple-700/10 flex items-center justify-center text-(--primary) font-semibold">
                    ★
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-(--primary)">
                      Local-first
                    </div>
                    <div className="text-xs text-gray-600">
                      Your data stays in the browser until you choose otherwise.
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-purple-700/10 flex items-center justify-center text-(--primary) font-semibold">
                    ⚡
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-(--primary)">
                      Fast iteration
                    </div>
                    <div className="text-xs text-gray-600">
                      Mock flows without a backend — perfect for prototypes and
                      demos.
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-xl border border-gray-100 bg-white shadow-lg p-6">
                <div className="flex items-center justify-between px-2 py-1">
                  <div className="flex items-center gap-2">
                    <img
                      className="w-8 h-8 rounded-full"
                      alt="Chatbot Avatar"
                      src="https://api.dicebear.com/9.x/bottts/svg?baseColor=5d00a8&mouth=smile02&texture[]&top=antenna,antennaCrooked&seed=Ryan"
                    />
                    <div>
                      <div className="text-sm font-medium">Opotin (demo)</div>
                      <div className="text-xs text-gray-500">
                        Local echo bot
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-gray-400">
                    <div className="w-1 h-1 rounded-full bg-green-500" /> Online
                  </div>
                </div>

                <div className="mt-3 p-3 bg-gray-50 rounded-md max-h-56 overflow-auto">
                  <div className="flex flex-col gap-2">
                    <div className="text-xs text-gray-500 ml-auto">You</div>
                    <div className="text-sm max-w-[85%] ml-auto bg-(--primary) text-white inline-block px-3 py-2 rounded-lg">
                      Hello — show me examples
                    </div>

                    <div className="text-xs text-gray-500 mt-2">Bot</div>
                    <div className="text-sm bg-white text-gray-800 max-w-[85%] inline-block px-3 py-2 rounded-lg border-gray-200 border">
                      Here are a few prompts to try:{" "}
                      <span className="font-medium">Summarize my meeting</span>,{" "}
                      <span className="font-medium">Write a cold email</span>
                    </div>
                  </div>
                </div>

                <div className="mt-3 text-sm text-gray-600">
                  Open the chat in the bottom-right to play with the interface.
                  Messages are persisted to your browser.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-xl border border-gray-100 bg-white shadow-lg p-6">
            <h4 className="text-(--primary) font-bold">Features</h4>
            <ul className="mt-3 text-sm text-gray-700 space-y-2">
              <li>• Animated message entries</li>
              <li>• Typing indicator & simulated delays</li>
              <li>• LocalStorage persistence</li>
              <li>• Modular components for easy integration</li>
            </ul>
          </div>

          <div className="rounded-xl border border-gray-100 bg-white shadow-lg p-6">
            <h4 className="text-(--primary) font-bold">How it helps</h4>
            <p className="mt-2 text-sm text-gray-700">
              Designers and developers can prototype conversational flows
              quickly. Use Opotin to validate wording, timing, and message UX
              before wiring to real APIs.
            </p>
          </div>

          <div className="rounded-xl border border-gray-100 bg-white shadow-lg p-6">
            <h4 className="text-(--primary) font-bold">Try these prompts</h4>
            <div className="mt-3 text-sm text-gray-700 space-y-2">
              <div className="px-3 py-2 bg-gray-50 rounded">
                Suggest 5 subject lines for a follow-up email
              </div>
              <div className="px-3 py-2 bg-gray-50 rounded">
                Summarize the key takeaways from my notes
              </div>
              <div className="px-3 py-2 bg-gray-50 rounded">
                Plan a 30-minute meeting agenda
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-12">
        <div className="rounded-xl border border-gray-100 bg-white shadow-lg p-6">
          <h3 className="text-lg font-bold text-(--primary)">
            Frequently asked
          </h3>
          <div className="mt-4 space-y-4 text-sm text-gray-700">
            <div>
              <div className="font-medium">Where do messages go?</div>
              <div>
                They are stored in your browser's{" "}
                <code className="bg-gray-50 px-1 rounded">localStorage</code>.
                You can clear history from the chat header.
              </div>
            </div>

            <div>
              <div className="font-medium">Is the bot cloud-powered?</div>
              <div>
                Not in this demo. It simulates replies locally so you can
                iterate UI quickly. Wiring to a real model or API is
                straightforward.
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="max-w-6xl mx-auto px-6 py-10 text-sm text-gray-500">
        <div className="flex items-center justify-between">
          <div>Built for rapid prototyping • Local demo</div>
          <div>© {new Date().getFullYear()}</div>
        </div>
      </footer>
    </div>
  );
}
