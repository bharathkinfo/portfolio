"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { X, Send, RefreshCw } from "lucide-react";
import { portfolioData } from "@/data/portfolioData";
import ChatMarkdown from "./ChatMarkdown";

// ============================================================================
// BHARATH K'S PORTFOLIO ASSISTANT — FRONTEND CHAT COMPONENT
// Talks to /api/chat. Light liquid-glass window; the launcher is a small
// drop of the hero's liquid with two blinking eyes.
// ============================================================================

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const INITIAL_MESSAGE: Message = {
  id: "welcome-msg",
  role: "assistant",
  content:
    "Hi! I'm **Bharath's AI assistant**. Ask me about his projects (like *Alumni Connect* or *AuraVision*), his skills, or how to hire him.",
};

const SUGGESTIONS = ["Tell me about your projects", "What are your top skills?", "How can I hire you?"];

const Eyes = ({ small = false }: { small?: boolean }) => {
  const reduce = useReducedMotion();

  return (
    <span className="flex items-center gap-1" aria-hidden="true">
      {[0, 1].map((i) => (
        <motion.span
          key={i}
          animate={reduce ? undefined : { scaleY: [1, 1, 0.1, 1, 1] }}
          transition={
            reduce ? undefined : { repeat: Infinity, duration: 3.6, times: [0, 0.86, 0.9, 0.94, 1] }
          }
          className={`${small ? "w-1 h-2.5" : "w-1.5 h-4"} rounded-full bg-white`}
        />
      ))}
    </span>
  );
};

export default function AIChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const msgCounterRef = useRef(0);
  const nextMsgId = () => `msg-${++msgCounterRef.current}`;

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen, isLoading]);

  const closeChat = () => {
    const focusInside = panelRef.current?.contains(document.activeElement);
    setIsOpen(false);
    if (focusInside) {
      requestAnimationFrame(() => launcherRef.current?.focus());
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    const raf = requestAnimationFrame(() => inputRef.current?.focus());
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeChat();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen]);

  const handleSendMessage = async (e?: React.FormEvent, overrideText?: string) => {
    if (e) e.preventDefault();
    const userMessageText = (overrideText ?? input).trim();
    if (!userMessageText || isLoading) return;

    const newUserMsg: Message = {
      id: nextMsgId(),
      role: "user",
      content: userMessageText,
    };

    const updatedMessages = [...messages, newUserMsg];
    setMessages(updatedMessages);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      const data = await response.json();

      const assistantReply: Message = {
        id: nextMsgId(),
        role: "assistant",
        content:
          data.reply ||
          "I'm sorry, I couldn't generate a response. Please try again!",
      };

      setMessages((prev) => [...prev, assistantReply]);
    } catch (error) {
      console.error("Chat Error:", error);
      const errorReply: Message = {
        id: nextMsgId(),
        role: "assistant",
        content:
          `⚠️ Network connection error. Please check your internet connection or reach out to Bharath directly at ${portfolioData.personal.email}.`,
      };
      setMessages((prev) => [...prev, errorReply]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetChat = () => {
    setMessages([INITIAL_MESSAGE]);
    inputRef.current?.focus();
  };

  return (
    <div className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-50 flex flex-col items-end">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            ref={panelRef}
            id="ai-chat-panel"
            role="dialog"
            aria-labelledby="chatbot-title"
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ type: "spring", damping: 26, stiffness: 320 }}
            style={{ transformOrigin: "bottom right" }}
            data-lenis-prevent
            className="glass w-[calc(100vw-2.5rem)] max-w-[400px] h-[min(560px,calc(100dvh-7.5rem))] mb-4 rounded-[var(--radius-glass)] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-5 py-4 flex items-center justify-between border-b border-line">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-full bg-indigo grid place-items-center shrink-0">
                  <Eyes small />
                </span>
                <div>
                  <h2 id="chatbot-title" className="font-display text-base font-bold text-ink leading-tight">
                    Bharath&apos;s assistant
                  </h2>
                  <p className="text-xs text-muted">Answers from his portfolio, powered by Gemini</p>
                </div>
              </div>
              <div className="flex items-center">
                <button
                  type="button"
                  onClick={handleResetChat}
                  aria-label="Start a new conversation"
                  className="w-9 h-9 grid place-items-center rounded-full text-muted hover:text-ink hover:bg-ink/[0.05] transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={closeChat}
                  aria-label="Close chat"
                  className="w-9 h-9 grid place-items-center rounded-full text-muted hover:text-ink hover:bg-ink/[0.05] transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div
              className="flex-1 p-4 overflow-y-auto space-y-3 custom-scrollbar"
              aria-live="polite"
              aria-relevant="additions"
              aria-busy={isLoading}
            >
              {messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[85%] rounded-3xl px-4 py-3 text-sm leading-relaxed ${
                      msg.role === "user"
                        ? "bg-indigo text-white rounded-br-md"
                        : "bg-white border border-line text-ink-soft rounded-bl-md [&_strong]:text-ink [&_a]:text-indigo"
                    }`}
                  >
                    {msg.role === "assistant" ? (
                      <ChatMarkdown content={msg.content} />
                    ) : (
                      <div className="whitespace-pre-wrap">{msg.content}</div>
                    )}
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex justify-start" aria-hidden="true">
                  <div className="bg-white border border-line rounded-3xl rounded-bl-md px-4 py-3.5 flex items-center gap-1.5">
                    {[0, 1, 2].map((i) => (
                      <span
                        key={i}
                        className="w-1.5 h-1.5 rounded-full bg-ink/40 motion-safe:animate-bounce"
                        style={{ animationDelay: `${i * 0.15}s` }}
                      />
                    ))}
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Suggestions */}
            <div className="px-4 pt-2 flex flex-wrap gap-1.5">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => handleSendMessage(undefined, s)}
                  disabled={isLoading}
                  className="px-3 py-1.5 rounded-full bg-white border border-ink/20 text-xs text-ink-soft hover:border-indigo/50 hover:text-ink transition-colors cursor-pointer disabled:opacity-50"
                >
                  {s}
                </button>
              ))}
            </div>

            {/* Input */}
            <form onSubmit={handleSendMessage} className="p-3 flex items-center gap-2">
              <label htmlFor="chat-input" className="sr-only">
                Ask a question
              </label>
              <input
                ref={inputRef}
                id="chat-input"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about projects, skills or hiring"
                disabled={isLoading}
                maxLength={1000}
                className="flex-1 bg-white border border-ink/25 hover:border-ink/40 rounded-full px-4 py-2.5 text-sm text-ink placeholder:text-muted focus:outline-none focus:border-indigo focus:ring-4 focus:ring-indigo/15 transition disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                aria-label="Send message"
                className="w-10 h-10 rounded-full bg-indigo text-white grid place-items-center shrink-0 hover:bg-indigo-deep transition-colors disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Launcher */}
      <motion.button
        ref={launcherRef}
        type="button"
        onClick={() => (isOpen ? closeChat() : setIsOpen(true))}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        aria-label={isOpen ? "Close AI assistant" : "Ask Bharath's AI assistant"}
        aria-expanded={isOpen}
        aria-controls={isOpen ? "ai-chat-panel" : undefined}
        className="group relative w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-indigo grid place-items-center shadow-[0_16px_40px_-12px_rgba(75,63,216,0.7)] cursor-pointer"
      >
        <span
          aria-hidden="true"
          className="absolute -inset-1 rounded-full bg-saffron/40 blur-md -z-10 motion-safe:animate-pulse"
        />
        {isOpen ? <X className="w-6 h-6 text-white" /> : <Eyes />}
        {!isOpen && (
          <span className="absolute right-full mr-3 hidden sm:block whitespace-nowrap rounded-full glass px-3.5 py-1.5 text-xs font-semibold text-ink opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity pointer-events-none">
            Ask my AI
          </span>
        )}
      </motion.button>
    </div>
  );
}
