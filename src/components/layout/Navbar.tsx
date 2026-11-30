"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { portfolioData } from "@/data/portfolioData";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { scrollToTarget } from "@/utils/scroll";

const NAV_LINKS = [
  { name: "Work", href: "#projects" },
  { name: "Expertise", href: "#capabilities" },
  { name: "Skills", href: "#skills" },
  { name: "Experience", href: "#experience" },
  { name: "Awards", href: "#achievements" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const toggleBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileMenuOpen(false);
        toggleBtnRef.current?.focus();
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setMobileMenuOpen(false);
      }
    };

    const mq = window.matchMedia("(min-width: 1024px)");
    const onBreakpoint = () => {
      if (mq.matches) setMobileMenuOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    mq.addEventListener("change", onBreakpoint);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
      mq.removeEventListener("change", onBreakpoint);
    };
  }, [mobileMenuOpen]);

  const go = (href: string) => {
    setMobileMenuOpen(false);
    scrollToTarget(href);
  };

  return (
    <header className="fixed top-3 sm:top-4 inset-x-0 z-40 px-3 sm:px-6 pointer-events-none">
      <motion.div
        ref={containerRef}
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-auto mx-auto max-w-6xl"
      >
        <div
          className={`rounded-full transition-colors duration-300 ${
            scrolled || mobileMenuOpen ? "glass" : "bg-transparent border border-transparent"
          }`}
        >
          <div className="flex items-center justify-between gap-3 sm:gap-4 pl-2 pr-2 py-2">
            <a
              href="#hero"
              onClick={(e) => {
                e.preventDefault();
                go("#hero");
              }}
              className="flex items-center gap-2.5 rounded-full pr-3 shrink-0 whitespace-nowrap"
              aria-label="Bharath K, back to top"
            >
              <span className="w-9 h-9 rounded-full grid place-items-center bg-indigo font-display text-sm font-bold text-white">
                BK
              </span>
              <span className="hidden sm:block font-display text-[15px] font-semibold tracking-tight text-ink">
                Bharath K
              </span>
            </a>

            <nav aria-label="Sections" className="hidden lg:flex items-center">
              {NAV_LINKS.map((link) => (
                <button
                  key={link.name}
                  type="button"
                  onClick={() => go(link.href)}
                  className="px-3.5 py-2 rounded-full text-sm text-ink-soft hover:text-ink hover:bg-ink/[0.05] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {link.name}
                </button>
              ))}
            </nav>

            <div className="flex items-center gap-1.5 shrink-0">
              <a
                href={portfolioData.personal.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-1 px-3.5 py-2 rounded-full text-sm text-ink-soft hover:text-ink hover:bg-ink/[0.05] transition-colors whitespace-nowrap"
              >
                Resume
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() => go("#contact")}
                className="hidden sm:inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold text-white bg-indigo hover:bg-indigo-deep transition-colors cursor-pointer whitespace-nowrap"
              >
                Get in touch
              </button>
              <button
                ref={toggleBtnRef}
                type="button"
                onClick={() => setMobileMenuOpen((o) => !o)}
                className="lg:hidden w-10 h-10 grid place-items-center rounded-full text-ink hover:bg-ink/[0.06] transition-colors cursor-pointer"
                aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileMenuOpen}
                aria-controls={mobileMenuOpen ? "mobile-nav-menu" : undefined}
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.nav
              id="mobile-nav-menu"
              aria-label="Sections"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="lg:hidden mt-2 glass rounded-[1.75rem] overflow-hidden"
            >
              <div className="p-3 flex flex-col">
                {NAV_LINKS.map((link) => (
                  <button
                    key={link.name}
                    type="button"
                    onClick={() => go(link.href)}
                    className="text-left px-4 py-3 rounded-2xl font-display text-xl font-semibold text-ink hover:bg-ink/[0.05] transition-colors cursor-pointer"
                  >
                    {link.name}
                  </button>
                ))}
                <div className="grid grid-cols-2 gap-2 mt-3 sm:hidden">
                  <a
                    href={portfolioData.personal.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-3 rounded-full text-sm font-medium text-ink text-center border border-line bg-white"
                  >
                    Resume
                  </a>
                  <button
                    type="button"
                    onClick={() => go("#contact")}
                    className="px-4 py-3 rounded-full text-sm font-semibold text-white bg-indigo text-center cursor-pointer"
                  >
                    Get in touch
                  </button>
                </div>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </motion.div>
    </header>
  );
}
