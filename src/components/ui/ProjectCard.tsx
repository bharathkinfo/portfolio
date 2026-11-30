"use client";

import React, { useRef } from "react";
import Image from "next/image";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { Project } from "@/types";
import TechBadge from "./TechBadge";
import { ArrowUpRight } from "lucide-react";
import { liquidStyle } from "@/utils/liquid";
import { cn } from "@/utils/cn";

export type ProjectCardSize = "wide" | "narrow" | "half" | "full";

interface ProjectCardProps {
  project: Project;
  size: ProjectCardSize;
  onOpenModal: (project: Project) => void;
}

const IMAGE_SIZES: Record<ProjectCardSize, string> = {
  wide: "(max-width: 767px) 92vw, (max-width: 1023px) 90vw, 720px",
  half: "(max-width: 767px) 92vw, (max-width: 1023px) 44vw, 540px",
  narrow: "(max-width: 767px) 92vw, (max-width: 1023px) 44vw, 350px",
  full: "(max-width: 767px) 92vw, 440px",
};

// Detect coarse pointer (touch) — SSR-safe
function isCoarsePointer(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(pointer: coarse)").matches;
}

export default function ProjectCard({ project, size, onOpenModal }: ProjectCardProps) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();

  // 3D tilt that follows the pointer, settling back on leave.
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const spring = { stiffness: 160, damping: 18, mass: 0.4 };
  const rotateX = useSpring(useTransform(py, [0, 1], [5, -5]), spring);
  const rotateY = useSpring(useTransform(px, [0, 1], [-6, 6]), spring);
  const glareX = useTransform(px, [0, 1], ["0%", "100%"]);
  const glareY = useTransform(py, [0, 1], ["0%", "100%"]);
  const glare = useTransform(
    [glareX, glareY],
    ([x, y]) => `radial-gradient(400px circle at ${x} ${y}, rgba(255,255,255,0.45), transparent 60%)`
  );

  const onMove = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== "mouse" || isCoarsePointer() || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
  };
  const onLeave = () => {
    px.set(0.5);
    py.set(0.5);
  };

  const isBig = size === "wide" || size === "full";
  const titleId = `project-${project.id}`;
  const hostLabel = project.demoUrl?.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

  // On touch / reduced-motion, skip tilt style entirely
  const tiltStyle = (reduce || isCoarsePointer()) ? undefined : { rotateX, rotateY, transformPerspective: 1100 };

  return (
    <motion.article
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={tiltStyle}
      // Scroll-entrance: subtle lift from below; reduced on mobile (no rotateX)
      initial={reduce ? undefined : { opacity: 0, y: 32 }}
      whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10%" }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      aria-labelledby={titleId}
      className={cn(
        "group relative glass overflow-hidden flex",
        isBig ? "rounded-[var(--radius-glass)]" : "rounded-[var(--radius-tile)]",
        size === "full" ? "flex-col md:flex-row" : "flex-col",
        size === "wide" && "md:col-span-2 lg:col-span-4",
        size === "half" && "md:col-span-1 lg:col-span-3",
        size === "narrow" && "md:col-span-1 lg:col-span-2",
        size === "full" && "md:col-span-2 lg:col-span-6"
      )}
    >
      {/* Liquid echo + framed website preview */}
      <div
        className={cn(
          "relative shrink-0 overflow-hidden flex flex-col justify-between",
          size === "full" && "md:w-[44%]",
          // Compact header height on mobile for non-flagship cards
          !isBig && "h-28 md:h-auto"
        )}
      >
        <div
          style={liquidStyle(project.accentColor)}
          className="liquid-chip absolute inset-0"
          aria-hidden="true"
        />

        <div className="relative flex items-center justify-between gap-2 p-4 pb-3">
          <span className="rounded-full bg-white/85 px-3 py-1 text-xs font-medium text-ink">
            {project.category}
          </span>
          {project.demoUrl && (
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="relative z-20 inline-flex items-center gap-1 rounded-full bg-ink px-3 py-1.5 min-h-7 text-xs font-semibold text-white hover:bg-indigo transition-colors"
              aria-label={`Open ${project.title} live site in a new tab`}
            >
              Live
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          )}
        </div>

        {/* Show browser preview only on big cards, or on md+ for compact ones */}
        {project.image ? (
          <div className={cn("relative px-4 pt-1", !isBig && "hidden md:block")}>
            <div className="rounded-t-xl overflow-hidden border border-b-0 border-white/85 bg-white shadow-[0_14px_30px_-10px_rgba(23,21,46,0.35)]">
              <div className="h-5 px-2.5 flex items-center gap-1.5 border-b border-line bg-white/95">
                <span className="flex items-center gap-1" aria-hidden="true">
                  <span className="w-1.5 h-1.5 rounded-full bg-ink/20" />
                  <span className="w-1.5 h-1.5 rounded-full bg-ink/20" />
                  <span className="w-1.5 h-1.5 rounded-full bg-ink/20" />
                </span>
                {hostLabel && (
                  <span className="text-[10px] text-muted truncate ml-1">{hostLabel}</span>
                )}
              </div>
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-porcelain-deep">
                <Image
                  src={project.image}
                  alt={`${project.title} website preview`}
                  fill
                  sizes={IMAGE_SIZES[size]}
                  className="object-cover object-top transition-transform duration-500 ease-liquid group-hover:scale-[1.03]"
                />
              </div>
            </div>
          </div>
        ) : (
          <div className={cn("relative", isBig ? "h-44 sm:h-52" : "h-16 md:h-24")}>
            {isBig && (
              <p
                aria-hidden="true"
                className="pointer-events-none absolute bottom-3 left-5 pb-1 font-display font-extrabold text-white/90 text-[clamp(3rem,7vw,5.5rem)] leading-none mix-blend-overlay select-none"
              >
                {project.title.split(" ")[0]}
              </p>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-col flex-1 p-5 md:p-6 lg:p-7">
        <h3
          id={titleId}
          className={cn(
            "font-display font-bold tracking-tight text-ink leading-[1.05]",
            isBig ? "text-2xl md:text-3xl lg:text-4xl" : "text-xl md:text-2xl"
          )}
        >
          {/* Stretched button: the whole card opens the case study */}
          <button
            type="button"
            onClick={() => onOpenModal(project)}
            className="text-left cursor-pointer after:absolute after:inset-0 after:z-10 after:content-[''] focus-visible:outline-none"
          >
            {project.title}
          </button>
        </h3>
        <p className="mt-1.5 text-sm text-muted">{project.subtitle}</p>

        <p className={cn(
          "mt-3 text-ink-soft leading-relaxed",
          isBig ? "text-sm md:text-base" : "text-sm line-clamp-1 md:line-clamp-3"
        )}>
          {project.tagline}
        </p>

        <div className="mt-4 md:mt-6 flex flex-wrap gap-1.5">
          {/* Mobile compact cards: show 3 chips; big cards and desktop: existing limits */}
          {project.techStack.slice(0, isBig ? 6 : 3).map((tech) => (
            <TechBadge key={tech} name={tech} accent={project.accentColor} />
          ))}
          {project.techStack.length > (isBig ? 6 : 3) && (
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs text-muted">
              +{project.techStack.length - (isBig ? 6 : 3)} more
            </span>
          )}
        </div>

        <span className="mt-auto pt-5 md:pt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo">
          Read the case study
          <ArrowUpRight
            aria-hidden="true"
            className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        </span>
      </div>

      {/* Moving glare */}
      {!reduce && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          style={{ background: glare }}
        />
      )}

      {/* Keyboard focus ring */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] ring-inset ring-[3px] ring-indigo opacity-0 group-has-[button:focus-visible]:opacity-100 forced-colors:outline forced-colors:outline-2 forced-colors:-outline-offset-2"
      />
    </motion.article>
  );
}
