import { type JSX } from "react";
import { IoInformation as InfoIcon } from "react-icons/io5";
import { BsLightningFill as LightningIcon } from "react-icons/bs";

export default function Hero(): JSX.Element {
  return (
    <div className="min-h-screen text-gray-900">
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(ellipse_at_top_left,var(--tw-gradient-stops))] from-purple-200 to-transparent" />

        <div className="max-w-6xl mx-auto px-6 py-24 lg:py-36 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <h1 className="text-5xl sm:text-6xl font-extrabold leading-tight text-transparent bg-clip-text bg-linear-to-br from-purple-700 to-(--primary)">
                Your TAMK Student Guide Assistant
              </h1>

              <p className="mt-6 text-lg text-gray-500 max-w-2xl">
                Opotin is your AI advisor for everything TAMK. Get instant
                answers about student life, policies, services, and more — all
                based on the official student guide. Ask anything about your
                studies and we'll help you navigate your journey at Tampere
                University of Applied Sciences.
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
                  About TAMK
                </a>
              </div>

              <div className="mt-10 flex gap-4 items-center">
                <div className="flex items-center gap-3">
                  <div className="min-w-10 h-10 rounded-full bg-purple-700/10 flex items-center justify-center text-(--primary) font-semibold">
                    <InfoIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-(--primary)">
                      Official Information
                    </div>
                    <div className="text-xs text-gray-600">
                      Answers sourced directly from the TAMK student guide.
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="min-w-10 h-10 rounded-full bg-purple-700/10 flex items-center justify-center text-(--primary) font-semibold">
                    <LightningIcon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-(--primary)">
                      Instant Answers
                    </div>
                    <div className="text-xs text-gray-600">
                      Get quick responses to your questions 24/7.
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
                      <div className="text-sm font-medium">Opotin</div>
                      <div className="text-xs text-gray-500">
                        TAMK Student Guide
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
                      What are the admission requirements?
                    </div>

                    <div className="text-xs text-gray-500 mt-2">Opotin</div>
                    <div className="text-sm bg-white text-gray-800 max-w-[85%] inline-block px-3 py-2 rounded-lg border-gray-200 border">
                      I can help with that! Feel free to ask me about{" "}
                      <span className="font-medium">tuition fees</span>,{" "}
                      <span className="font-medium">student services</span>,{" "}
                      <span className="font-medium">campus life</span>, and
                      more.
                    </div>
                  </div>
                </div>

                <div className="mt-3 text-sm text-gray-600">
                  Open the chat in the bottom-right to start exploring. Your
                  questions help guide your TAMK experience.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-xl border border-gray-100 bg-white shadow-lg p-6">
            <h4 className="text-(--primary) font-bold">What You Can Ask</h4>
            <ul className="mt-3 text-sm text-gray-700 space-y-2">
              <li>• Student services and support</li>
              <li>• Policies and regulations</li>
              <li>• Campus information</li>
              <li>• Student life and activities</li>
            </ul>
          </div>

          <div className="rounded-xl border border-gray-100 bg-white shadow-lg p-6">
            <h4 className="text-(--primary) font-bold">How It Helps</h4>
            <p className="mt-2 text-sm text-gray-700">
              Navigate your TAMK journey with confidence. Get accurate, reliable
              answers straight from the official student guide without searching
              through documents.
            </p>
          </div>

          <div className="rounded-xl border border-gray-100 bg-white shadow-lg p-6">
            <h4 className="text-(--primary) font-bold">Try These Questions</h4>
            <div className="mt-3 text-sm text-gray-700 space-y-2">
              <div className="px-3 py-2 bg-gray-50 rounded">
                How do I access student health services?
              </div>
              <div className="px-3 py-2 bg-gray-50 rounded">
                What are the library opening hours?
              </div>
              <div className="px-3 py-2 bg-gray-50 rounded">
                Where can I find housing information?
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
              <div className="font-medium">
                What information does Opotin have?
              </div>
              <div>
                Opotin has access to the official TAMK student guide and can
                answer questions about student life, services, policies, and
                campus information.
              </div>
            </div>

            <div>
              <div className="font-medium">
                What if Opotin doesn't know an answer?
              </div>
              <div>
                If the information isn't in the student guide, Opotin will let
                you know. For other questions, contact TAMK directly through
                their official channels.
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="max-w-6xl mx-auto px-6 py-10 text-sm text-gray-500">
        <div className="flex items-center justify-between">
          <div>Your TAMK Student Guide Companion • © 2024 TAMK</div>
          <div>© {new Date().getFullYear()}</div>
        </div>
      </footer>
    </div>
  );
}
