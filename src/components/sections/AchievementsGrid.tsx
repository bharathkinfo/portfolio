"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { portfolioData } from "@/data/portfolioData";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/utils/cn";

const TABS = [
  { id: "technical", label: "Tech competitions" },
  { id: "discipline", label: "State athletics" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function AchievementsGrid() {
  const [tab, setTab] = useState<TabId>("technical");
  const tabRefs = useRef<Record<TabId, HTMLButtonElement | null>>({
    technical: null,
    discipline: null,
  });

  const awards = portfolioData.achievements.filter((a) =>
    tab === "technical" ? a.isTechnical : !a.isTechnical
  );

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, current: TabId) => {
    const idx = TABS.findIndex((t) => t.id === current);
    let nextIdx: number | null = null;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % TABS.length;
    else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + TABS.length) % TABS.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = TABS.length - 1;

    if (nextIdx === null) return;
    e.preventDefault();
    const nextTab = TABS[nextIdx].id;
    setTab(nextTab);
    tabRefs.current[nextTab]?.focus();
  };

  return (
    <section id="achievements" className="relative z-10 scroll-mt-20 py-16 md:py-24 lg:py-32 px-5 sm:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="grid md:grid-cols-[1.4fr_1fr] gap-4 md:gap-6 items-end mb-6 md:mb-10">
          <h2 className="section-title">Awards, on stage and off</h2>
          <p className="lede md:justify-self-end">
            National debugging and paper wins, and the state-level lifting that taught me to train
            for the long haul.
          </p>
        </div>

        <div role="tablist" aria-label="Award type" className="inline-flex p-1 rounded-full bg-ink/[0.05] mb-6 md:mb-10">
          {TABS.map((t) => {
            const count = portfolioData.achievements.filter((a) =>
              t.id === "technical" ? a.isTechnical : !a.isTechnical
            ).length;
            const selected = tab === t.id;
            return (
              <button
                key={t.id}
                ref={(el) => {
                  tabRefs.current[t.id] = el;
                }}
                id={`awards-tab-${t.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                tabIndex={selected ? 0 : -1}
                onClick={() => setTab(t.id)}
                onKeyDown={(e) => handleTabKeyDown(e, t.id)}
                className={cn(
                  "relative px-4 py-2 min-h-[44px] rounded-full text-sm font-medium transition-colors cursor-pointer",
                  "aria-selected:bg-white aria-selected:text-ink aria-selected:shadow-sm",
                  "aria-selected:after:content-[''] aria-selected:after:absolute aria-selected:after:inset-x-4 aria-selected:after:bottom-1 aria-selected:after:border-b-2 aria-selected:after:border-indigo",
                  !selected && "text-muted hover:text-ink"
                )}
              >
                {t.label} <span className="text-muted">({count})</span>
              </button>
            );
          })}
        </div>

        <div
          role="tabpanel"
          aria-labelledby={`awards-tab-${tab}`}
          tabIndex={0}
          className="focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo focus-visible:ring-offset-4 focus-visible:ring-offset-porcelain rounded-[var(--radius-tile)]"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              // Mobile: horizontal swipe row; md+: grid
              className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-4 pl-5 -ml-5 no-scrollbar md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-5 md:overflow-visible md:snap-none md:pb-0 md:pl-0 md:ml-0"
              role="region"
              aria-label="Award cards, scroll horizontally on mobile"
            >
              {awards.map((award) => (
                <article
                  key={award.title}
                  className="glass rounded-[var(--radius-tile)] overflow-hidden flex flex-col min-w-[82vw] snap-start shrink-0 md:min-w-0 md:shrink"
                >
                  {award.image && (
                    <div className="relative aspect-[4/3] bg-porcelain-deep">
                      <Image
                        src={award.image}
                        alt={`${award.title}, ${award.organization}`}
                        fill
                        sizes="(max-width: 640px) 82vw, (max-width: 1024px) 50vw, 360px"
                        className="object-cover"
                      />
                      {award.badge && (
                        <span className="absolute top-3 left-3 rounded-full bg-saffron px-3 py-1 text-xs font-semibold text-ink">
                          {award.badge}
                        </span>
                      )}
                    </div>
                  )}
                  <div className="p-5 md:p-6 flex flex-col flex-1">
                    <p className="text-sm text-muted">{award.date}</p>
                    <h3 className="mt-1 font-display text-xl font-bold tracking-tight text-ink leading-snug">
                      {award.title}
                    </h3>
                    <p className="mt-1 text-sm font-medium text-ink-soft">{award.organization}</p>
                    <p className="mt-3 text-sm text-ink-soft leading-relaxed">{award.description}</p>
                    {award.image && (
                      <a
                        href={award.image}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`View certificate for ${award.title}`}
                        className="mt-auto pt-5 inline-flex items-center gap-1 text-sm font-semibold text-indigo hover:underline min-h-[44px]"
                      >
                        View certificate
                        <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-12 md:mt-16">
          <h3 className="font-display text-xl font-bold tracking-tight text-ink">Hackathons and workshops</h3>
          <ul className="mt-5 border-t border-line sm:grid sm:grid-cols-[1fr_auto_auto] sm:gap-x-6">
            {portfolioData.certifications.map((cert) => (
              <li
                key={cert.title}
                className="grid sm:grid-cols-subgrid sm:col-span-3 items-baseline gap-y-1 py-4 border-b border-line"
              >
                <span className="font-medium text-ink">{cert.title}</span>
                <span className="text-sm text-muted">
                  {cert.issuer}, {cert.date}
                </span>
                {cert.image ? (
                  <a
                    href={cert.image}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`View certificate for ${cert.title}`}
                    className="text-sm font-semibold text-indigo hover:underline sm:justify-self-end min-h-[44px] inline-flex items-center"
                  >
                    View
                  </a>
                ) : (
                  <span aria-hidden="true" />
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
