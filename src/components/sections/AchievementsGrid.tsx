"use client";

import React, { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { portfolioData } from "@/data/portfolioData";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/utils/cn";

const TABS = [
  { id: "technical", label: "Tech competitions" },
  { id: "discipline", label: "State athletics" },
] as const;

export default function AchievementsGrid() {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("technical");
  const awards = portfolioData.achievements.filter((a) =>
    tab === "technical" ? a.isTechnical : !a.isTechnical
  );

  return (
    <section id="achievements" className="relative z-10 py-24 sm:py-32 px-5 sm:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="grid md:grid-cols-[1.4fr_1fr] gap-6 items-end mb-10">
          <h2 className="section-title">Awards, on stage and off</h2>
          <p className="lede md:justify-self-end">
            National debugging and paper wins, and the state-level lifting that taught me to train
            for the long haul.
          </p>
        </div>

        <div role="tablist" aria-label="Award type" className="inline-flex p-1 rounded-full bg-ink/[0.05] mb-10">
          {TABS.map((t) => {
            const count = portfolioData.achievements.filter((a) =>
              t.id === "technical" ? a.isTechnical : !a.isTechnical
            ).length;
            return (
              <button
                key={t.id}
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={cn(
                  "px-4 py-2 rounded-full text-sm font-medium transition-colors cursor-pointer",
                  tab === t.id ? "bg-white text-ink shadow-sm" : "text-muted hover:text-ink"
                )}
              >
                {t.label} <span className="text-muted">({count})</span>
              </button>
            );
          })}
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <AnimatePresence mode="popLayout" initial={false}>
            {awards.map((award) => (
              <motion.article
                key={award.title}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="glass rounded-[var(--radius-tile)] overflow-hidden flex flex-col"
              >
                {award.image && (
                  <div className="relative aspect-[4/3] bg-porcelain-deep">
                    <Image
                      src={award.image}
                      alt={`${award.title}, ${award.organization}`}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 360px"
                      className="object-cover"
                    />
                    {award.badge && (
                      <span className="absolute top-3 left-3 rounded-full bg-saffron px-3 py-1 text-xs font-semibold text-ink">
                        {award.badge}
                      </span>
                    )}
                  </div>
                )}
                <div className="p-6 flex flex-col flex-1">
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
                      className="mt-auto pt-5 inline-flex items-center gap-1 text-sm font-semibold text-indigo hover:underline"
                    >
                      View certificate
                      <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </div>

        <div className="mt-16">
          <h3 className="font-display text-xl font-bold tracking-tight text-ink">Hackathons and workshops</h3>
          <ul className="mt-5 border-t border-line">
            {portfolioData.certifications.map((cert) => (
              <li
                key={cert.title}
                className="grid sm:grid-cols-[1fr_auto_auto] items-baseline gap-x-6 gap-y-1 py-4 border-b border-line"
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
                    className="text-sm font-semibold text-indigo hover:underline"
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
