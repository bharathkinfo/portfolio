"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { portfolioData } from "@/data/portfolioData";
import { ChevronDown } from "lucide-react";

const EASE = [0.22, 1, 0.36, 1] as const;

export default function ExperienceTimeline() {
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const toggle = (key: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const items = [
    ...portfolioData.experience.map((e) => ({
      key: e.company,
      period: e.period,
      title: e.role,
      org: e.company,
      body: e.description,
      points: e.keyAchieved,
      accent: e.accent,
    })),
    {
      key: "education",
      period: "2022 – 2026",
      title: "B.E. Computer Science Engineering",
      org: "M.A.M College of Engineering and Technology",
      body: "Data structures, algorithms, networks, databases and AI. CGPA 8.0, with national-level wins in debugging and full-stack contests along the way.",
      points: [] as string[],
      accent: "#0b7559",
    },
  ];

  return (
    <section id="experience" className="relative z-10 scroll-mt-20 py-16 md:py-24 lg:py-32 px-5 sm:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="grid md:grid-cols-[1.4fr_1fr] gap-4 md:gap-6 items-end mb-8 md:mb-14">
          <h2 className="section-title">Where I&apos;ve worked</h2>
          <p className="lede md:justify-self-end">
            Internships where I shipped real features, and the degree behind them.
          </p>
        </div>

        <ol className="relative">
          {items.map((item, i) => {
            const isExpanded = expanded.has(item.key);
            const hasMore = item.points.length > 3;
            const visiblePoints = hasMore && !isExpanded
              ? item.points.slice(0, 3)
              : item.points;

            return (
              <li
                key={item.key}
                className="relative grid md:grid-cols-[12rem_1fr] gap-2 md:gap-12 pb-10 md:pb-12 last:pb-0"
              >
                {/* Timeline line */}
                {i < items.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="absolute left-[7px] md:left-[calc(15rem+7px)] top-3 -bottom-1.5 w-px bg-line"
                  />
                )}
                {/* Timeline dot */}
                <span
                  aria-hidden="true"
                  className="absolute left-0 md:left-[15rem] top-1.5 w-[15px] h-[15px] rounded-full ring-4 ring-porcelain"
                  style={{ backgroundColor: item.accent }}
                />

                {/* Date — above role on mobile, right-column on desktop */}
                <p className="pl-8 md:pl-0 text-sm font-medium text-muted md:text-right md:pt-1.5">
                  {item.period}
                </p>

                <div className="pl-8 md:pl-10">
                  <h3 className="font-display text-xl md:text-2xl lg:text-[1.75rem] font-bold tracking-tight text-ink leading-tight">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-ink-soft font-medium">{item.org}</p>
                  <p className="mt-3 md:mt-4 text-ink-soft leading-relaxed max-w-[62ch]">{item.body}</p>

                  {item.points.length > 0 && (
                    <>
                      <ul className="mt-4 space-y-2 max-w-[62ch]">
                        <AnimatePresence initial={false}>
                          {visiblePoints.map((pt) => (
                            <motion.li
                              key={pt}
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.3, ease: EASE }}
                              className="flex gap-3 text-ink-soft leading-relaxed overflow-hidden"
                            >
                              <span aria-hidden="true" className="mt-2.5 w-1.5 h-1.5 rounded-full bg-ink/40 shrink-0" />
                              {pt}
                            </motion.li>
                          ))}
                        </AnimatePresence>
                      </ul>

                      {hasMore && (
                        <button
                          type="button"
                          onClick={() => toggle(item.key)}
                          className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-indigo hover:text-indigo-deep transition-colors cursor-pointer min-h-[44px]"
                          aria-expanded={isExpanded}
                        >
                          <motion.span
                            animate={{ rotate: isExpanded ? 180 : 0 }}
                            transition={{ duration: 0.25 }}
                          >
                            <ChevronDown className="w-4 h-4" aria-hidden="true" />
                          </motion.span>
                          {isExpanded
                            ? "Show less"
                            : `Show ${item.points.length - 3} more`}
                        </button>
                      )}
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
