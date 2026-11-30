"use client";

import React, { useState, useRef, useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
  useDragControls,
  type MotionValue,
  useMotionValue,
  useTransform,
  useSpring,
} from "framer-motion";
import { X, Send, RefreshCw } from "lucide-react";
import { portfolioData } from "@/data/portfolioData";
import ChatMarkdown from "./ChatMarkdown";

// ============================================================================
// BHARATH K'S PORTFOLIO ASSISTANT — DOCK ORB & CHAT PANEL
// Talks to /api/chat. Renders the center AI orb in the bottom dock and
// morphs its chat panel above the dock.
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
    <span className="relative z-10 flex items-center gap-1" aria-hidden="true">
      {[0, 1].map((i) => (
        <motion.span
          key={i}
          animate={reduce ? undefined : { scaleY: [1, 1, 0.1, 1, 1] }}
          transition={
            reduce ? undefined : { repeat: Infinity, duration: 3.6, times: [0, 0.86, 0.9, 0.94, 1] }
          }
          className={`${small ? "w-1 h-2.5" : "w-1.5 h-3.5"} rounded-full bg-white`}
        />
      ))}
    </span>
  );
};

const subscribeMobile = (cb: () => void) => {
  const mq = window.matchMedia("(max-width: 767px)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const getIsMobile = () => window.matchMedia("(max-width: 767px)").matches;
const getServerIsMobile = () => false;

interface AIChatbotProps {
  portalTarget?: HTMLElement | null;
  mouseX?: MotionValue<number>;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export default function AIChatbot({
  portalTarget,
  mouseX: externalMouseX,
  isOpen: controlledOpen,
  onOpenChange,
}: AIChatbotProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isOpen = controlledOpen ?? internalOpen;
  const setIsOpen = (next: boolean) => {
    if (controlledOpen === undefined) setInternalOpen(next);
    onOpenChange?.(next);
  };

  const [messages, setMessages] = useState<Message[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [introHint, setIntroHint] = useState(false);

  const reduce = useReducedMotion();
  const isMobile = useSyncExternalStore(subscribeMobile, getIsMobile, getServerIsMobile);
  const dragControls = useDragControls();

  const msgCounterRef = useRef(0);
  const nextMsgId = () => `msg-${++msgCounterRef.current}`;

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const orbWrapRef = useRef<HTMLDivElement>(null);
  const hasInteractedRef = useRef(false);

  // Subtle macOS-dock magnification when hovered on desktop
  const fallbackMouseX = useMotionValue(Infinity);
  const mouseX = externalMouseX ?? fallbackMouseX;
  const distance = useTransform(mouseX, (val) => {
    if (reduce || isMobile || val === Infinity || !orbWrapRef.current) return 150;
    const bounds = orbWrapRef.current.getBoundingClientRect();
    return val - bounds.left - bounds.width / 2;
  });
  const rawScale = useTransform(distance, [-110, 0, 110], [1, 1.16, 1]);
  const dockScale = useSpring(rawScale, { mass: 0.1, stiffness: 220, damping: 16 });

  // One-time subtle ring pulse + tooltip ~4s after load (never auto-opens)
  useEffect(() => {
    let hideTimer: ReturnType<typeof setTimeout> | undefined;
    const showTimer = setTimeout(() => {
      if (hasInteractedRef.current) return;
      setIntroHint(true);
      hideTimer = setTimeout(() => setIntroHint(false), 3600);
    }, 4000);
    return () => {
      clearTimeout(showTimer);
      if (hideTimer) clearTimeout(hideTimer);
    };
  }, []);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    }
  }, [messages, isOpen, isLoading, reduce]);

  const openChat = () => {
    hasInteractedRef.current = true;
    setIntroHint(false);
    setIsOpen(true);
  };

  const closeChat = () => {
    const focusInside = panelRef.current?.contains(document.activeElement);
    setIsOpen(false);
    if (focusInside) {
      requestAnimationFrame(() => launcherRef.current?.focus());
    }
  };

  const closeChatRef = useRef(closeChat);
  useEffect(() => {
    closeChatRef.current = closeChat;
  });

  useEffect(() => {
    if (!isOpen) return;
    const raf = requestAnimationFrame(() => inputRef.current?.focus());
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeChatRef.current();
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

  const panelMotion = reduce
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: 0.16 },
      }
    : {
        initial: { opacity: 0, scale: 0.18, y: 32, borderRadius: "9999px" },
        animate: { opacity: 1, scale: 1, y: 0, borderRadius: "1.75rem" },
        exit: { opacity: 0, scale: 0.18, y: 32, borderRadius: "9999px" },
        transition: { type: "spring" as const, damping: 26, stiffness: 310, mass: 0.8 },
      };

  const panelContent = (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={panelRef}
          id="ai-chat-panel"
          role="dialog"
          aria-labelledby="chatbot-title"
          drag={isMobile && !reduce ? "y" : false}
          dragControls={dragControls}
          dragListener={false}
          dragConstraints={{ top: 0, bottom: 320 }}
          dragElastic={{ top: 0.04, bottom: 0.45 }}
          dragSnapToOrigin
          onDragEnd={(_, info) => {
            if (info.offset.y > 120 || info.velocity.y > 600) {
              closeChat();
            }
          }}
          {...panelMotion}
          style={{ transformOrigin: "bottom center" }}
          data-lenis-prevent
          className="pointer-events-auto glass w-[min(390px,100%)] md:w-[420px] h-[min(410px,calc(100dvh-210px))] md:h-[min(540px,calc(100dvh-140px))] rounded-[1.75rem] flex flex-col overflow-hidden"
        >
          {/* Mobile drag handle + Header */}
          <div
            onPointerDown={(e) => {
              if (isMobile && !reduce && !(e.target as HTMLElement).closest("button")) {
                dragControls.start(e);
              }
            }}
            className="touch-none md:touch-auto border-b border-line"
          >
            <div className="md:hidden pt-2.5 flex justify-center" aria-hidden="true">
              <span className="w-10 h-1 rounded-full bg-ink/20" />
            </div>
            <div className="px-5 py-3.5 md:py-4 flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <span className="relative w-9 h-9 rounded-full bg-indigo grid place-items-center shrink-0 overflow-hidden">
                  <span className="orb-glow" aria-hidden="true" />
                  <Eyes small />
                </span>
                <div className="min-w-0">
                  <h2 id="chatbot-title" className="font-display text-base font-bold text-ink leading-tight truncate">
                    Bharath&apos;s assistant
                  </h2>
                  <p className="text-xs text-muted truncate">Answers from his portfolio, powered by Gemini</p>
                </div>
              </div>
              <div className="flex items-center shrink-0">
                <button
                  type="button"
                  onClick={handleResetChat}
                  aria-label="Start a new conversation"
                  className="w-10 h-10 md:w-9 md:h-9 grid place-items-center rounded-full text-muted hover:text-ink hover:bg-ink/[0.05] transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={closeChat}
                  aria-label="Close chat"
                  className="w-10 h-10 md:w-9 md:h-9 grid place-items-center rounded-full text-muted hover:text-ink hover:bg-ink/[0.05] transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Messages */}
          <div
            data-lenis-prevent
            className="flex-1 p-3.5 md:p-4 overflow-y-auto overscroll-contain space-y-3 custom-scrollbar"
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
                      : "bg-white/90 border border-line text-ink rounded-bl-md [&_strong]:text-ink [&_a]:text-indigo"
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
              className="flex-1 bg-white/90 border border-ink/25 hover:border-ink/40 rounded-full px-4 py-2.5 text-sm text-ink placeholder:text-muted focus:outline-none focus:border-indigo focus:ring-4 focus:ring-indigo/15 transition disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              aria-label="Send message"
              className="w-11 h-11 md:w-10 md:h-10 rounded-full bg-indigo text-white grid place-items-center shrink-0 hover:bg-indigo-deep transition-colors disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <>
      <motion.div
        ref={orbWrapRef}
        style={reduce || isMobile ? undefined : { scale: dockScale }}
        className="relative -mt-4 md:-mt-5 shrink-0 origin-bottom"
      >
        {/* Subtle outer aura so the AI orb stands out clearly in the dock */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-1.5 rounded-full bg-saffron/30 blur-md"
        />

        {/* One-time subtle ring pulse ~4s after page load */}
        {introHint && !isOpen && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-1.5 rounded-full border-2 border-saffron/80 motion-safe:animate-ping"
            style={{ animationIterationCount: 2, animationDuration: "1.6s" }}
          />
        )}

        <motion.button
          ref={launcherRef}
          type="button"
          onClick={() => (isOpen ? closeChat() : openChat())}
          whileTap={reduce ? undefined : { scale: 0.94 }}
          aria-label="Ask Bharath's AI assistant"
          aria-expanded={isOpen}
          aria-controls={isOpen ? "ai-chat-panel" : undefined}
          className="group relative w-[52px] h-[52px] md:w-14 md:h-14 rounded-full bg-indigo grid place-items-center shadow-[0_14px_34px_-8px_rgba(75,63,216,0.8)] ring-2 ring-white/90 cursor-pointer overflow-visible"
        >
          <span className="absolute inset-0 rounded-full overflow-hidden pointer-events-none" aria-hidden="true">
            <span className="orb-glow" />
          </span>

          {isOpen ? <X className="relative z-10 w-5 h-5 md:w-6 md:h-6 text-white" /> : <Eyes />}

          {!isOpen && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-1.5 left-1/2 -translate-x-1/2 z-20 px-1.5 py-[1px] rounded-full bg-saffron text-ink font-display text-[9px] font-extrabold leading-none tracking-wide shadow-xs border border-white/90"
            >
              AI
            </span>
          )}

          {!isOpen && (
            <span
              className={`absolute bottom-full mb-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full glass px-3 py-1.5 text-xs font-semibold text-ink pointer-events-none transition-opacity duration-200 ${
                introHint
                  ? "opacity-100"
                  : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
              }`}
            >
              Ask my AI
            </span>
          )}
        </motion.button>
      </motion.div>

      {portalTarget ? createPortal(panelContent, portalTarget) : null}
    </>
  );
}
