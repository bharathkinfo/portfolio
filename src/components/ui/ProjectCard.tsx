"use client";

import React, { useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { Project } from "@/types";
import TechBadge from "./TechBadge";
import { ArrowUpRight } from "lucide-react";
import { liquidStyle } from "@/utils/liquid";
import { cn } from "@/utils/cn";

export type ProjectCardSize = "wide" | "narrow" | "full";

interface ProjectCardProps {
  project: Project;
  size: ProjectCardSize;
  index: number;
  onOpenModal: (project: Project) => void;
}

export default function ProjectCard({ project, size, index, onOpenModal }: ProjectCardProps) {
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
    ([x, y]) => `radial-gradient(400px circle at ${x} ${y}, rgba(255,255,255,0.45), transparent 60%)`,
  );

  const onMove = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
  };
  const onLeave = () => {
    px.set(0.5);
    py.set(0.5);
  };

  const isBig = size !== "narrow";
  const titleId = `project-${project.id}`;

  return (
    // 3D entrance: each card swings up out of the page as it scrolls in.
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 70, rotateX: 18, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: index * 0.06 }}
      style={{ transformPerspective: 1200, transformOrigin: "50% 100%" }}
      className={cn(
        size === "wide" && "lg:col-span-4",
        size === "narrow" && "lg:col-span-2",
        size === "full" && "lg:col-span-6",
      )}
    >
      <motion.article
        ref={ref}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        style={reduce ? undefined : { rotateX, rotateY, transformPerspective: 1100 }}
        aria-labelledby={titleId}
        className={cn(
          "group relative glass overflow-hidden flex h-full",
          isBig ? "rounded-[var(--radius-glass)]" : "rounded-[var(--radius-tile)]",
          size === "full" ? "flex-col md:flex-row" : "flex-col",
        )}
      >
        {/* Liquid echo of the hero — the card's signature */}
        <div
          style={liquidStyle(project.accentColor)}
          className={cn(
            "liquid-chip relative shrink-0",
            size === "full" ? "h-44 md:h-auto md:w-[38%]" : isBig ? "h-56 sm:h-64" : "h-36",
          )}
        >
          {isBig && (
            <p
              aria-hidden="true"
              className="absolute bottom-3 left-5 font-display font-extrabold text-white/90 text-[clamp(3rem,7vw,5.5rem)] leading-none mix-blend-overlay select-none"
            >
              {project.title.split(" ")[0]}
            </p>
          )}
        </div>

        {/* Category + live link sit above the card's click overlay */}
        <div
          className={cn(
            "absolute top-4 left-4 z-20 flex items-center justify-between gap-2 pointer-events-none",
            size === "full" ? "right-4 md:right-auto md:w-[calc(38%-2rem)]" : "right-4",
          )}
        >
          <span className="rounded-full bg-white/85 px-3 py-1 text-xs font-medium text-ink">{project.category}</span>
          {project.demoUrl && (
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="pointer-events-auto inline-flex items-center gap-1 rounded-full bg-ink px-3 py-1 text-xs font-semibold text-white hover:bg-indigo transition-colors"
              aria-label={`Open ${project.title} live site in a new tab`}
            >
              Live
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          )}
        </div>

        <div className="flex flex-col flex-1 p-6 sm:p-7">
          <h3
            id={titleId}
            className={cn(
              "font-display font-bold tracking-tight text-ink leading-[1.05]",
              isBig ? "text-3xl sm:text-4xl" : "text-2xl",
            )}
          >
            {/* Stretched button: the whole card opens the case study */}
            <button
              onClick={() => onOpenModal(project)}
              className="text-left cursor-pointer after:absolute after:inset-0 after:z-10 after:content-[''] focus-visible:outline-none"
            >
              {project.title}
            </button>
          </h3>
          <p className="mt-2 text-sm text-muted">{project.subtitle}</p>

          <p className={cn("mt-4 text-ink-soft leading-relaxed", isBig ? "text-base" : "text-sm line-clamp-3")}>
            {project.tagline}
          </p>

          <div className="mt-6 flex flex-wrap gap-1.5">
            {project.techStack.slice(0, isBig ? 6 : 4).map((tech) => (
              <TechBadge key={tech} name={tech} accent={project.accentColor} />
            ))}
            {project.techStack.length > (isBig ? 6 : 4) && (
              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs text-muted">
                +{project.techStack.length - (isBig ? 6 : 4)} more
              </span>
            )}
          </div>

          <span className="mt-auto pt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo">
            Read the case study
            <ArrowUpRight
              aria-hidden="true"
              className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </span>
        </div>

        {/* Moving glare that sells the glass under the tilt */}
        {!reduce && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
            style={{ background: glare }}
          />
        )}

        {/* Keyboard focus ring for the stretched button */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] ring-2 ring-indigo ring-offset-2 ring-offset-porcelain opacity-0 group-has-[button:focus-visible]:opacity-100"
        />
      </motion.article>
    </motion.div>
  );
}
