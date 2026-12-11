
"use client";

import { useState, FormEvent } from "react";
import {
  Bot,
  Send,
  Sparkles,
  User,
  Loader2,
  Dumbbell,
  Utensils,
  Target,
  X,
} from "lucide-react";
import api from "@/lib/axios";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const suggestions = [
  {
    label: "Workout plan",
    message: "Suggest a beginner-friendly workout plan.",
    Icon: Dumbbell,
  },
  {
    label: "Diet advice",
    message: "Suggest a healthy diet for muscle building.",
    Icon: Utensils,
  },
  {
    label: "Fitness goals",
    message: "How can I improve my overall fitness?",
    Icon: Target,
  },
];

export default function ZenAIChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  const sendMessage = async (
    messageText: string,
    e?: FormEvent<HTMLFormElement>
  ) => {
    e?.preventDefault();

    const message = messageText.trim();

    if (!message || loading) return;

    setError("");
    setMessages((prev) => [
      ...prev,
      { role: "user", content: message },
    ]);
    setInput("");
    setLoading(true);

    try {
      const response = await api.post("/api/ai/chat", {
        message,
      });

      const reply = response.data?.data?.reply;

      if (!response.data?.success || !reply) {
        throw new Error(
          response.data?.message || "Unable to generate a response."
        );
      }

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: reply },
      ]);
    } catch (err: unknown) {
      let errorMessage = "Unable to connect with ZenAI. Please try again.";

      if (typeof err === "object" && err !== null && "response" in err) {
        const axiosError = err as {
          response?: { data?: { message?: string } };
        };

        errorMessage =
          axiosError.response?.data?.message || errorMessage;
      }

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="zenai" className="relative overflow-hidden bg-[#0D1510] px-6 py-24 md:px-12">
      <div className="absolute -left-32 top-20 h-72 w-72 rounded-full bg-emerald-500/10 blur-[100px]" />
      <div className="absolute -right-32 bottom-10 h-72 w-72 rounded-full bg-emerald-500/10 blur-[100px]" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2">
        <div>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-xs font-bold uppercase tracking-[3px] text-emerald-400">
            <Sparkles size={15} />
            Introducing ZenAI
          </div>

          <h2 className="text-4xl font-black uppercase leading-tight sm:text-5xl md:text-6xl">
            Your Personal
            <span className="block text-emerald-400">AI Fitness Coach.</span>
          </h2>

          <p className="mt-6 max-w-xl leading-8 text-zinc-400">
            Meet ZenAI, your intelligent fitness companion. Get workout
            guidance, nutrition suggestions and answers to your fitness
            questions, whenever you need them.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            {suggestions.map(({ label, Icon }) => (
              <div
                key={label}
                className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm text-zinc-300"
              >
                <Icon size={17} className="text-emerald-400" />
                {label}
              </div>
            ))}
          </div>

          <button
            onClick={() => setIsOpen(true)}
            className="mt-9 inline-flex items-center gap-3 rounded-xl bg-emerald-400 px-7 py-4 font-bold text-black transition hover:-translate-y-1 hover:bg-emerald-300"
          >
            Chat with ZenAI
            <Sparkles size={18} />
          </button>
        </div>

        <div className="overflow-hidden rounded-3xl border border-emerald-400/20 bg-[#080D0A] shadow-2xl shadow-emerald-950/30">
          <div className="flex items-center gap-4 border-b border-white/10 p-5">
            <div className="grid h-12 w-12 place-items-center rounded-xl bg-emerald-400/10">
              <Bot size={26} className="text-emerald-400" />
            </div>

            <div className="flex-1">
              <h3 className="font-bold">ZenAI Assistant</h3>
              <p className="mt-1 text-xs text-emerald-400">
                Your Personal AI Fitness Coach
              </p>
            </div>

            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          </div>

          <div className="min-h-[310px] space-y-5 p-5">
            {messages.length === 0 ? (
              <div className="py-7 text-center">
                <Bot size={42} className="mx-auto text-emerald-400" />
                <h3 className="mt-4 text-xl font-bold">
                  Hey! I'm ZenAI.
                </h3>
                <p className="mt-2 text-sm leading-6 text-zinc-400">
                  Ask me anything about workouts, nutrition or fitness goals.
                </p>

                <div className="mt-6 flex flex-wrap justify-center gap-2">
                  {suggestions.map(({ label, message, Icon }) => (
                    <button
                      key={label}
                      onClick={() => {
                        setIsOpen(true);
                        void sendMessage(message);
                      }}
                      disabled={loading}
                      className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-zinc-300 transition hover:border-emerald-400 hover:text-emerald-400"
                    >
                      <Icon size={14} />
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex gap-3 ${
                    message.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  {message.role === "assistant" && (
                    <Bot className="mt-1 shrink-0 text-emerald-400" size={20} />
                  )}

                  <div
                    className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-6 ${
                      message.role === "user"
                        ? "bg-emerald-400 text-black"
                        : "bg-white/5 text-zinc-200"
                    }`}
                  >
                    {message.content}
                  </div>

                  {message.role === "user" && (
                    <User className="mt-1 shrink-0 text-emerald-400" size={20} />
                  )}
                </div>
              ))
            )}

            {loading && (
              <div className="flex items-center gap-3 text-sm text-zinc-400">
                <Loader2 className="animate-spin text-emerald-400" size={19} />
                ZenAI is thinking...
              </div>
            )}

            {error && (
              <p className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                {error}
              </p>
            )}
          </div>

          <form
            onSubmit={(e) => void sendMessage(input, e)}
            className="flex gap-3 border-t border-white/10 p-4"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask ZenAI anything..."
              maxLength={1000}
              className="min-w-0 flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition placeholder:text-zinc-500 focus:border-emerald-400"
            />

            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-emerald-400 text-black transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Send size={19} />
            </button>
          </form>
        </div>
      </div>

      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-emerald-400/30 bg-[#080D0A] shadow-2xl">
            <button
              onClick={() => setIsOpen(false)}
              aria-label="Close chat"
              className="absolute right-4 top-4 text-zinc-400 transition hover:text-white"
            >
              <X size={21} />
            </button>

            <div className="p-6">
              <div className="flex items-center gap-3">
                <Bot className="text-emerald-400" size={28} />
                <div>
                  <h3 className="font-bold">Chat with ZenAI</h3>
                  <p className="text-xs text-zinc-400">AI Fitness Assistant</p>
                </div>
              </div>

              <p className="mt-5 text-sm leading-6 text-zinc-400">
                Your chat is available in the assistant section below. You can
                continue asking questions there.
              </p>

              <button
                onClick={() => {
                  setIsOpen(false);
                  document.getElementById("zenai")?.scrollIntoView({
                    behavior: "smooth",
                  });
                }}
                className="mt-5 w-full rounded-xl bg-emerald-400 px-5 py-3 font-bold text-black transition hover:bg-emerald-300"
              >
                Continue Chatting
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
