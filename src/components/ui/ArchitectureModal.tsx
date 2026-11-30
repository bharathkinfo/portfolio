"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Project } from "@/types";
import TechBadge from "./TechBadge";
import MagneticButton from "./MagneticButton";
import { X, ExternalLink, Check } from "lucide-react";
import { GithubIcon } from "./SocialIcons";
import { liquidStyle } from "@/utils/liquid";
import { cn } from "@/utils/cn";

interface ArchitectureModalProps {
  project: Project | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function ArchitectureModal({ project, isOpen, onClose }: ArchitectureModalProps) {
  const [tab, setTab] = useState<"story" | "preview">("story");
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;
    setTab("story");
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const lastFocused = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onCloseRef.current();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      lastFocused?.focus?.();
    };
  }, [isOpen, project?.id]);

  if (!project) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 bg-ink/30 backdrop-blur-md"
            onClick={onClose}
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="case-study-title"
            initial={{ opacity: 0, y: 40, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.98 }}
            transition={{ type: "spring", damping: 28, stiffness: 300 }}
            data-lenis-prevent
            className="relative z-10 w-full max-w-4xl max-h-[92vh] overflow-y-auto custom-scrollbar bg-porcelain rounded-t-[var(--radius-glass)] sm:rounded-[var(--radius-glass)] shadow-[0_40px_80px_-30px_rgba(23,21,46,0.45)]"
          >
            {/* Liquid header */}
            <div style={liquidStyle(project.accentColor)} className="liquid-chip relative h-40 sm:h-48">
              <button
                ref={closeRef}
                onClick={onClose}
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/85 grid place-items-center text-ink hover:bg-white transition-colors cursor-pointer"
                aria-label="Close case study"
              >
                <X className="w-5 h-5" />
              </button>
              <span className="absolute top-4 left-5 rounded-full bg-white/85 px-3 py-1 text-xs font-medium text-ink">
                {project.category}
              </span>
            </div>

            <div className="p-6 sm:p-10">
              <h2
                id="case-study-title"
                className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-ink leading-[1]"
              >
                {project.title}
              </h2>
              <p className="mt-3 text-lg text-muted">{project.subtitle}</p>

              {project.demoUrl && (
                <div role="tablist" aria-label="Case study view" className="mt-8 inline-flex p-1 rounded-full bg-ink/[0.05]">
                  {(["story", "preview"] as const).map((t) => (
                    <button
                      key={t}
                      role="tab"
                      aria-selected={tab === t}
                      onClick={() => setTab(t)}
                      className={cn(
                        "px-4 py-2 rounded-full text-sm font-medium transition-colors cursor-pointer",
                        tab === t ? "bg-white text-ink shadow-sm" : "text-muted hover:text-ink"
                      )}
                    >
                      {t === "story" ? "Case study" : "Live preview"}
                    </button>
                  ))}
                </div>
              )}

              {tab === "preview" && project.demoUrl ? (
                <div className="mt-6">
                  <div className="rounded-[var(--radius-tile)] overflow-hidden border border-line bg-white">
                    <div className="flex items-center gap-3 px-4 py-2.5 border-b border-line">
                      <span className="flex-1 truncate text-xs text-muted">
                        {project.demoUrl.replace(/^https?:\/\//, "")}
                      </span>
                      <a
                        href={project.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-indigo hover:underline"
                      >
                        Open in new tab
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    </div>
                    <iframe
                      src={project.demoUrl}
                      title={`${project.title} live preview`}
                      className="w-full h-[60vh] border-0 bg-porcelain"
                      sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                      loading="lazy"
                    />
                  </div>
                  <p className="mt-3 text-sm text-muted">
                    Some sites block being shown inside another page. If the preview stays blank, open it in a new tab.
                  </p>
                </div>
              ) : (
                <div className="mt-8 space-y-10">
                  <p className="font-display text-2xl sm:text-[1.75rem] leading-snug tracking-tight text-ink text-pretty">
                    {project.tagline}
                  </p>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="rounded-[var(--radius-tile)] bg-white border border-line p-6">
                      <h3 className="text-sm font-semibold text-ink">The problem</h3>
                      <p className="mt-2 text-ink-soft leading-relaxed">{project.problem}</p>
                    </div>
                    <div className="rounded-[var(--radius-tile)] bg-white border border-line p-6">
                      <h3 className="text-sm font-semibold text-ink">What I built</h3>
                      <p className="mt-2 text-ink-soft leading-relaxed">{project.solution}</p>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-display text-xl font-bold text-ink">How it works</h3>
                    <ul className="mt-4 space-y-3">
                      {project.architectureHighlights.map((h) => (
                        <li key={h} className="flex items-start gap-3 text-ink-soft leading-relaxed">
                          <span
                            className="mt-1 w-5 h-5 rounded-full grid place-items-center shrink-0 text-white"
                            style={{ backgroundColor: project.accentColor === "#e8a317" ? "#17152e" : project.accentColor }}
                            aria-hidden="true"
                          >
                            <Check className="w-3 h-3" />
                          </span>
                          {h}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-ink mb-3">Built with</h3>
                    <div className="flex flex-wrap gap-1.5">
                      {project.techStack.map((tech) => (
                        <TechBadge key={tech} name={tech} accent={project.accentColor} />
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {(project.githubUrl || project.demoUrl) && (
                <div className="mt-10 pt-6 border-t border-line flex flex-wrap justify-end gap-3">
                  {project.githubUrl && (
                    <MagneticButton href={project.githubUrl} target="_blank" rel="noopener noreferrer" variant="secondary">
                      <GithubIcon className="w-4 h-4" />
                      View source
                    </MagneticButton>
                  )}
                  {project.demoUrl && (
                    <MagneticButton href={project.demoUrl} target="_blank" rel="noopener noreferrer" variant="primary">
                      Visit live site
                      <ExternalLink className="w-4 h-4" aria-hidden="true" />
                    </MagneticButton>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
