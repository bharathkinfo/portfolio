"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Project } from "@/types";
import TechBadge from "./TechBadge";
import MagneticButton from "./MagneticButton";
import { X, ExternalLink, Check } from "lucide-react";
import { GithubIcon } from "./SocialIcons";
import { liquidStyle } from "@/utils/liquid";
import { cn } from "@/utils/cn";
import { stopLenis, startLenis } from "@/utils/scroll";

interface ArchitectureModalProps {
  project: Project | null;
  isOpen: boolean;
  onClose: () => void;
}

const MODAL_TABS = ["story", "preview"] as const;

let cachedSupportsDisplayTransition: boolean | undefined;
function canTransitionDisplay(): boolean {
  if (cachedSupportsDisplayTransition !== undefined) return cachedSupportsDisplayTransition;
  if (typeof window === "undefined" || !window.CSS?.supports?.("transition-behavior", "allow-discrete") || !document.body) {
    return false;
  }
  const probe = document.createElement("div");
  probe.style.cssText = "transition: display 1s allow-discrete !important; display: block;";
  document.body.appendChild(probe);
  const initialDisplay = getComputedStyle(probe).display;
  probe.style.display = "none";
  cachedSupportsDisplayTransition =
    initialDisplay === "block" && getComputedStyle(probe).display === "block";
  probe.remove();
  return cachedSupportsDisplayTransition;
}

function supportsTopLayerExit(): boolean {
  return Boolean(typeof window !== "undefined" && window.CSS?.supports?.("overlay", "auto") && canTransitionDisplay());
}

export default function ArchitectureModal({ project, isOpen, onClose }: ArchitectureModalProps) {
  const [tabState, setTabState] = useState<{ id: string; tab: "story" | "preview" }>({
    id: "",
    tab: "story",
  });
  const [loadedUrl, setLoadedUrl] = useState<string | null>(null);

  const dialogRef = useRef<HTMLDialogElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const tabRefs = useRef<Record<"story" | "preview", HTMLButtonElement | null>>({
    story: null,
    preview: null,
  });
  const onCloseRef = useRef(onClose);
  // Swipe-to-close state
  const touchStartY = useRef<number>(0);
  const touchStartScrollTop = useRef<number>(0);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const tab = project && tabState.id === project.id ? tabState.tab : "story";
  const setTab = (next: "story" | "preview") => {
    if (project) setTabState({ id: project.id, tab: next });
  };
  const iframeLoading = tab === "preview" && Boolean(project?.demoUrl) && loadedUrl !== project?.demoUrl;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    let cancelled = false;

    const closeWithExitFallback = async () => {
      if (!dialog.open) return;
      if (!supportsTopLayerExit()) {
        dialog.setAttribute("data-closing", "");
        const animations = dialog.getAnimations({ subtree: true });
        if (animations.length > 0) {
          await Promise.race([
            Promise.allSettled(animations.map((a) => a.finished)),
            new Promise((r) => setTimeout(r, 600)),
          ]);
        }
        if (cancelled || !dialog.hasAttribute("data-closing")) return;
        dialog.removeAttribute("data-closing");
      }
      if (dialog.open) dialog.close();
      startLenis();
    };

    if (isOpen && project) {
      dialog.removeAttribute("data-closing");
      if (!dialog.open) {
        dialog.showModal();
      }
      stopLenis();
      if (scrollAreaRef.current) {
        scrollAreaRef.current.scrollTop = 0;
      }
      if (!dialog.contains(document.activeElement)) {
        closeRef.current?.focus();
      }
    } else if (dialog.open) {
      void closeWithExitFallback();
    }

    return () => {
      cancelled = true;
    };
  }, [isOpen, project]);

  // Light-dismiss fallback for browsers without <dialog closedby="any"> (e.g. Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;

    const outside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    let pressedOutside = false;
    const onPointerDown = (e: PointerEvent) => {
      if (dialog.open) pressedOutside = outside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (dialog.open && pressedOutside && outside(e)) {
        onCloseRef.current();
      }
      pressedOutside = false;
    };

    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("pointerup", onPointerUp);
    return () => {
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
    };
  }, [project]);

  useEffect(() => {
    return () => {
      startLenis();
    };
  }, []);

  // Swipe-down-to-close for mobile touch devices
  useEffect(() => {
    const dialog = dialogRef.current;
    const scrollArea = scrollAreaRef.current;
    if (!dialog || !scrollArea) return;

    let startY = 0;
    let startScrollTop = 0;

    const onTouchStart = (e: TouchEvent) => {
      startY = e.touches[0].clientY;
      startScrollTop = scrollArea.scrollTop;
    };
    const onTouchEnd = (e: TouchEvent) => {
      const dy = e.changedTouches[0].clientY - startY;
      if (dy > 100 && startScrollTop === 0) {
        onCloseRef.current();
      }
    };

    dialog.addEventListener("touchstart", onTouchStart, { passive: true });
    dialog.addEventListener("touchend", onTouchEnd, { passive: true });
    return () => {
      dialog.removeEventListener("touchstart", onTouchStart);
      dialog.removeEventListener("touchend", onTouchEnd);
    };
  }, [project]);

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, current: "story" | "preview") => {
    const idx = MODAL_TABS.indexOf(current);
    let nextIdx: number | null = null;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % MODAL_TABS.length;
    else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + MODAL_TABS.length) % MODAL_TABS.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = MODAL_TABS.length - 1;

    if (nextIdx === null) return;
    e.preventDefault();
    const nextTab = MODAL_TABS[nextIdx];
    setTab(nextTab);
    tabRefs.current[nextTab]?.focus();
  };

  if (!project) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="case-study-title"
      data-lenis-prevent
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClose={() => {
        startLenis();
        if (isOpen) onCloseRef.current();
      }}
      {...({ closedby: "any" } as Record<string, string>)}
      className="case-study-dialog m-0 mt-auto sm:m-auto w-full sm:w-[min(56rem,calc(100vw-3rem))] max-w-none max-h-[100dvh] sm:max-h-[92dvh] p-0 border-0 overflow-hidden bg-porcelain text-ink rounded-t-[var(--radius-glass)] sm:rounded-[var(--radius-glass)] shadow-[0_40px_80px_-30px_rgba(23,21,46,0.45)]"
    >
      {/* Mobile drag handle */}
      <div aria-hidden="true" className="sm:hidden flex justify-center pt-3 pb-1 shrink-0">
        <div className="w-10 h-1 rounded-full bg-ink/20" />
      </div>

      <div
        ref={scrollAreaRef}
        data-lenis-prevent
        className="flex-1 overflow-y-auto custom-scrollbar"
      >
        {/* Sticky close control so it stays reachable while reading long case studies */}
        <div className="sticky top-0 z-30 h-0 flex justify-end px-4 pt-4 pointer-events-none">
          <button
            ref={closeRef}
            type="button"
            autoFocus
            onClick={onClose}
            className="pointer-events-auto w-10 h-10 rounded-full bg-white/90 shadow-sm backdrop-blur-sm grid place-items-center text-ink hover:bg-white transition-colors cursor-pointer"
            aria-label="Close case study"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Liquid header */}
        <div style={liquidStyle(project.accentColor)} className="liquid-chip relative h-40 sm:h-48">
          <span className="absolute top-4 left-5 rounded-full bg-white/85 px-3 py-1 text-xs font-medium text-ink">
            {project.category}
          </span>
        </div>

        <div className="p-6 sm:p-10">
          <h1
            id="case-study-title"
            className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-ink leading-[1]"
          >
            {project.title}
          </h1>
          <p className="mt-3 text-lg text-muted">{project.subtitle}</p>

          {project.demoUrl && (
            <div role="tablist" aria-label="Case study view" className="mt-8 inline-flex p-1 rounded-full bg-ink/[0.05]">
              {MODAL_TABS.map((t) => {
                const selected = tab === t;
                return (
                  <button
                    key={t}
                    ref={(el) => {
                      tabRefs.current[t] = el;
                    }}
                    id={`modal-tab-${t}`}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => setTab(t)}
                    onKeyDown={(e) => handleTabKeyDown(e, t)}
                    className={cn(
                      "relative px-4 py-2 rounded-full text-sm font-medium transition-colors cursor-pointer",
                      "aria-selected:bg-white aria-selected:text-ink aria-selected:shadow-sm",
                      "aria-selected:after:content-[''] aria-selected:after:absolute aria-selected:after:inset-x-4 aria-selected:after:bottom-1 aria-selected:after:border-b-2 aria-selected:after:border-indigo",
                      !selected && "text-muted hover:text-ink"
                    )}
                  >
                    {t === "story" ? "Case study" : "Live preview"}
                  </button>
                );
              })}
            </div>
          )}

          {tab === "preview" && project.demoUrl ? (
            <div
              role="tabpanel"
              aria-labelledby="modal-tab-preview"
              className="mt-6"
            >
              <div className="rounded-[var(--radius-tile)] overflow-hidden border border-line bg-white">
                <div className="flex items-center gap-3 px-4 py-2.5 border-b border-line">
                  <span className="flex-1 truncate text-xs text-muted">
                    {project.demoUrl.replace(/^https?:\/\//, "")}
                  </span>
                  <a
                    href={project.demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo hover:underline shrink-0"
                  >
                    Open in new tab
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
                <div className="relative bg-porcelain aspect-[16/10] sm:aspect-auto sm:h-[60dvh]">
                  {project.image && (iframeLoading || project.iframeBlocked) && (
                    <Image
                      src={project.image}
                      alt={`${project.title} live website preview`}
                      fill
                      sizes="(max-width: 896px) 95vw, 830px"
                      className="object-cover object-top"
                    />
                  )}
                  {!project.iframeBlocked && (
                    <>
                      {iframeLoading && (
                        <div
                          aria-live="polite"
                          className="absolute bottom-3 left-3 z-10 rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-ink shadow-sm backdrop-blur-sm pointer-events-none"
                        >
                          Loading interactive embed…
                        </div>
                      )}
                      <iframe
                        src={project.demoUrl}
                        title={`${project.title} live preview`}
                        onLoad={() => setLoadedUrl(project.demoUrl ?? null)}
                        className={cn(
                          "relative w-full h-full border-0",
                          iframeLoading ? "bg-transparent" : "bg-white"
                        )}
                        sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                        loading="lazy"
                      />
                    </>
                  )}
                </div>
              </div>
              <p className="mt-3 text-sm text-muted">
                {project.iframeBlocked
                  ? "This site restricts third-party iframe embedding, so a live snapshot is shown above. Open it in a new tab to browse interactively."
                  : "If the interactive embed takes a moment to wake up, a preview snapshot stays visible until it finishes loading."}
              </p>
            </div>
          ) : (
            <div
              role={project.demoUrl ? "tabpanel" : undefined}
              aria-labelledby={project.demoUrl ? "modal-tab-story" : undefined}
              className="mt-8 space-y-10"
            >
              <p className="font-display text-2xl sm:text-[1.75rem] leading-snug tracking-tight text-ink text-pretty">
                {project.tagline}
              </p>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="rounded-[var(--radius-tile)] bg-white border border-line p-6">
                  <h2 className="text-sm font-semibold text-ink">The problem</h2>
                  <p className="mt-2 text-ink-soft leading-relaxed">{project.problem}</p>
                </div>
                <div className="rounded-[var(--radius-tile)] bg-white border border-line p-6">
                  <h2 className="text-sm font-semibold text-ink">What I built</h2>
                  <p className="mt-2 text-ink-soft leading-relaxed">{project.solution}</p>
                </div>
              </div>

              <div>
                <h2 className="font-display text-xl font-bold text-ink">How it works</h2>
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
                <h2 className="text-sm font-semibold text-ink mb-3">Built with</h2>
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
      </div>
    </dialog>
  );
}
