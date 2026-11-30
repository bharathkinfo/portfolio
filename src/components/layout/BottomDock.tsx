"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useTransform,
  useSpring,
  useReducedMotion,
  type MotionValue,
} from "framer-motion";
import {
  LayoutGrid,
  Sparkles,
  Wrench,
  Route,
  Trophy,
  Mail,
  FileText,
  Ellipsis,
  ArrowUpRight,
} from "lucide-react";
import { portfolioData } from "@/data/portfolioData";
import { scrollToTarget } from "@/utils/scroll";
import AIChatbot from "@/components/ui/AIChatbot";
import { cn } from "@/utils/cn";

type SectionId =
  | "projects"
  | "capabilities"
  | "skills"
  | "experience"
  | "achievements"
  | "contact";

interface DockNavItem {
  id: SectionId;
  label: string;
  href: `#${SectionId}`;
  icon: React.ComponentType<{ className?: string }>;
  side: "left" | "right";
  mobilePrimary: boolean;
}

const DOCK_ITEMS: DockNavItem[] = [
  {
    id: "projects",
    label: "Work",
    href: "#projects",
    icon: LayoutGrid,
    side: "left",
    mobilePrimary: true,
  },
  {
    id: "capabilities",
    label: "Expertise",
    href: "#capabilities",
    icon: Sparkles,
    side: "left",
    mobilePrimary: false,
  },
  {
    id: "skills",
    label: "Skills",
    href: "#skills",
    icon: Wrench,
    side: "left",
    mobilePrimary: true,
  },
  {
    id: "experience",
    label: "Experience",
    href: "#experience",
    icon: Route,
    side: "right",
    mobilePrimary: true,
  },
  {
    id: "achievements",
    label: "Awards",
    href: "#achievements",
    icon: Trophy,
    side: "right",
    mobilePrimary: false,
  },
  {
    id: "contact",
    label: "Contact",
    href: "#contact",
    icon: Mail,
    side: "right",
    mobilePrimary: true,
  },
];

const LEFT_ITEMS = DOCK_ITEMS.filter((item) => item.side === "left");
const RIGHT_ITEMS = DOCK_ITEMS.filter((item) => item.side === "right");
const MOBILE_OVERFLOW_ITEMS = DOCK_ITEMS.filter((item) => !item.mobilePrimary);

const subscribeMobile = (cb: () => void) => {
  const mq = window.matchMedia("(max-width: 767px)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const getIsMobile = () => window.matchMedia("(max-width: 767px)").matches;
const getServerIsMobile = () => false;

function MagnifySlot({
  mouseX,
  reduce,
  disabled,
  className,
  children,
}: {
  mouseX: MotionValue<number>;
  reduce: boolean;
  disabled: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const distance = useTransform(mouseX, (val) => {
    if (reduce || disabled || val === Infinity || !ref.current) return 150;
    const bounds = ref.current.getBoundingClientRect();
    return val - bounds.left - bounds.width / 2;
  });

  const rawScale = useTransform(distance, [-110, 0, 110], [1, 1.25, 1]);
  const scale = useSpring(rawScale, { mass: 0.1, stiffness: 220, damping: 16 });

  return (
    <motion.div
      ref={ref}
      style={reduce || disabled ? undefined : { scale }}
      className={cn("origin-bottom", className)}
    >
      {children}
    </motion.div>
  );
}

function ActiveDot({ reduce }: { reduce: boolean }) {
  return (
    <motion.span
      layoutId="dock-active-dot"
      transition={
        reduce
          ? { duration: 0 }
          : { type: "spring", stiffness: 420, damping: 32 }
      }
      aria-hidden="true"
      className="w-1 h-1 rounded-full bg-saffron mt-0.5"
    />
  );
}

export default function BottomDock() {
  const [activeId, setActiveId] = useState<SectionId | null>(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [overlayHost, setOverlayHost] = useState<HTMLDivElement | null>(null);

  const reduce = Boolean(useReducedMotion());
  const isMobile = useSyncExternalStore(subscribeMobile, getIsMobile, getServerIsMobile);

  const mouseX = useMotionValue(Infinity);
  const dockRef = useRef<HTMLDivElement>(null);
  const moreBtnRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  // Track active section with IntersectionObserver
  useEffect(() => {
    const ids = ["hero", ...DOCK_ITEMS.map((item) => item.id)];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            if (id === "hero") {
              setActiveId(null);
            } else {
              setActiveId(id as SectionId);
            }
          }
        }
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Dismiss mobile More sheet on Escape, outside click, or crossing md breakpoint
  useEffect(() => {
    if (!moreOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setMoreOpen(false);
        moreBtnRef.current?.focus();
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (
        sheetRef.current &&
        !sheetRef.current.contains(target) &&
        moreBtnRef.current &&
        !moreBtnRef.current.contains(target)
      ) {
        setMoreOpen(false);
      }
    };

    const mq = window.matchMedia("(min-width: 768px)");
    const onBreakpoint = () => {
      if (mq.matches) setMoreOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    mq.addEventListener("change", onBreakpoint);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
      mq.removeEventListener("change", onBreakpoint);
    };
  }, [moreOpen]);

  const navigate = (href: string) => {
    setMoreOpen(false);
    scrollToTarget(href);
  };

  const moreContainsActive =
    activeId === "capabilities" || activeId === "achievements";

  const renderDockLink = (item: DockNavItem) => {
    const Icon = item.icon;
    const isActive = activeId === item.id;
    const showDot = isActive && (!isMobile || item.mobilePrimary);

    return (
      <MagnifySlot
        key={item.id}
        mouseX={mouseX}
        reduce={reduce}
        disabled={isMobile}
        className={item.mobilePrimary ? "flex" : "hidden md:flex"}
      >
        <a
          href={item.href}
          onClick={(e) => {
            e.preventDefault();
            navigate(item.href);
          }}
          aria-label={item.label}
          aria-current={isActive ? "location" : undefined}
          className={cn(
            "relative flex flex-col items-center justify-center rounded-2xl transition-colors cursor-pointer",
            "min-w-[44px] min-h-[44px] md:min-w-[54px] md:h-[52px] px-1.5 md:px-2 py-1",
            isActive
              ? "text-ink font-semibold"
              : "text-ink-soft hover:text-ink"
          )}
        >
          <Icon className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
          <span className="hidden md:block text-[11px] leading-[1.15] mt-1 whitespace-nowrap">
            {item.label}
          </span>
          <span className="h-1.5 flex items-center justify-center" aria-hidden="true">
            {showDot && <ActiveDot reduce={reduce} />}
          </span>
        </a>
      </MagnifySlot>
    );
  };

  const moreSheet = (
    <AnimatePresence>
      {moreOpen && isMobile && (
        <motion.div
          ref={sheetRef}
          id="mobile-dock-more-sheet"
          role="dialog"
          aria-label="More navigation and resume"
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.96 }}
          animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.96 }}
          transition={
            reduce
              ? { duration: 0.14 }
              : { type: "spring", damping: 26, stiffness: 320 }
          }
          style={{ transformOrigin: "bottom right" }}
          className="pointer-events-auto absolute bottom-0 right-0 glass bg-white/85 w-[min(240px,calc(100vw-24px))] rounded-[1.5rem] p-2 flex flex-col gap-1"
        >
          {MOBILE_OVERFLOW_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeId === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(item.href);
                }}
                aria-current={isActive ? "location" : undefined}
                className={cn(
                  "min-h-[44px] px-3.5 py-2.5 rounded-2xl flex items-center justify-between text-sm transition-colors",
                  isActive
                    ? "bg-white text-ink font-semibold"
                    : "text-ink-soft hover:text-ink hover:bg-ink/[0.05]"
                )}
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
                  {item.label}
                </span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="w-1.5 h-1.5 rounded-full bg-saffron shrink-0"
                  />
                )}
              </a>
            );
          })}

          <div className="my-0.5 border-t border-line" aria-hidden="true" />

          <a
            href={portfolioData.personal.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMoreOpen(false)}
            className="min-h-[44px] px-3.5 py-2.5 rounded-2xl flex items-center justify-between text-sm font-medium text-ink-soft hover:text-ink hover:bg-ink/[0.05] transition-colors"
          >
            <span className="flex items-center gap-3">
              <FileText className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
              Resume
            </span>
            <ArrowUpRight className="w-4 h-4 shrink-0 text-muted" aria-hidden="true" />
          </a>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <div
      className="fixed inset-x-0 z-50 px-3 pointer-events-none flex flex-col-reverse items-center gap-3"
      style={{ bottom: "calc(env(safe-area-inset-bottom) + 16px)" }}
    >
      {/* Dock pill (first in DOM, visually at bottom via flex-col-reverse) */}
      <motion.div
        ref={dockRef}
        initial={reduce ? false : { opacity: 0, y: 36 }}
        animate={{ opacity: 1, y: 0 }}
        transition={
          reduce
            ? { duration: 0.01 }
            : { type: "spring", stiffness: 260, damping: 24, delay: 0.1 }
        }
        onPointerMove={(e) => {
          if (!reduce && !isMobile && e.pointerType === "mouse") {
            mouseX.set(e.clientX);
          }
        }}
        onPointerLeave={() => mouseX.set(Infinity)}
        className="pointer-events-auto relative w-full md:w-auto h-16 px-1.5 md:px-3"
      >
        {/* Separate glass backing layer so open overlays above don't nest inside backdrop-filter */}
        <div
          aria-hidden="true"
          className="glass bg-white/80 absolute inset-0 rounded-full pointer-events-none"
        />

        <nav
          aria-label="Primary"
          className="relative h-full flex items-center justify-between md:grid md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:items-center md:gap-2"
        >
          {/* Left side: BK monogram + Work + Expertise + Skills */}
          <div className="flex-[2] md:flex-initial flex items-center justify-around md:justify-end md:gap-0.5 min-w-0">
            <MagnifySlot
              mouseX={mouseX}
              reduce={reduce}
              disabled={isMobile}
              className="hidden md:flex"
            >
              <button
                type="button"
                onClick={() => {
                  setMoreOpen(false);
                  scrollToTarget(0);
                }}
                aria-label="Bharath K, scroll to top"
                className="min-w-[44px] min-h-[44px] grid place-items-center cursor-pointer rounded-full"
              >
                <span className="w-9 h-9 rounded-full grid place-items-center bg-indigo font-display text-xs font-bold text-white shadow-sm">
                  BK
                </span>
              </button>
            </MagnifySlot>

            {LEFT_ITEMS.map(renderDockLink)}
          </div>

          {/* Exact center: AI Orb */}
          <div className="shrink-0 px-0.5 md:px-1 flex items-center justify-center">
            <AIChatbot
              portalTarget={overlayHost}
              mouseX={mouseX}
              isOpen={chatOpen}
              onOpenChange={(open) => {
                setChatOpen(open);
                if (open) setMoreOpen(false);
              }}
            />
          </div>

          {/* Right side: Experience + Awards + Contact + Resume (+ Mobile More) */}
          <div className="flex-[3] md:flex-initial flex items-center justify-around md:justify-start md:gap-0.5 min-w-0">
            {RIGHT_ITEMS.map(renderDockLink)}

            <MagnifySlot
              mouseX={mouseX}
              reduce={reduce}
              disabled={isMobile}
              className="hidden md:flex"
            >
              <a
                href={portfolioData.personal.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open resume in a new tab"
                className="flex flex-col items-center justify-center rounded-2xl min-w-[54px] h-[52px] px-2 py-1 text-ink-soft hover:text-ink transition-colors"
              >
                <FileText className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
                <span className="text-[11px] leading-[1.15] mt-1 whitespace-nowrap">
                  Resume
                </span>
                <span className="h-1.5" aria-hidden="true" />
              </a>
            </MagnifySlot>

            <button
              ref={moreBtnRef}
              type="button"
              onClick={() => {
                const next = !moreOpen;
                setMoreOpen(next);
                if (next) setChatOpen(false);
              }}
              aria-label="More navigation links and resume"
              aria-expanded={moreOpen}
              aria-controls={moreOpen ? "mobile-dock-more-sheet" : undefined}
              className={cn(
                "flex md:hidden flex-col items-center justify-center rounded-2xl min-w-[44px] min-h-[44px] px-1.5 py-1 transition-colors cursor-pointer",
                moreOpen || moreContainsActive
                  ? "text-ink font-semibold"
                  : "text-ink-soft hover:text-ink"
              )}
            >
              <Ellipsis className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
              <span className="h-1.5 flex items-center justify-center" aria-hidden="true">
                {isMobile && moreContainsActive && <ActiveDot reduce={reduce} />}
              </span>
            </button>
          </div>
        </nav>
      </motion.div>

      {/* Overlay host (second in DOM, visually ABOVE dock via flex-col-reverse) */}
      <div
        ref={setOverlayHost}
        className="relative w-full max-w-[calc(100vw-24px)] md:max-w-[420px] flex flex-col items-center pointer-events-none"
      />
      {overlayHost ? createPortal(moreSheet, overlayHost) : null}
    </div>
  );
}
