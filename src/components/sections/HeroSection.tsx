"use client";

import React from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { motion, type Variants } from "framer-motion";
import { ArrowDown, ArrowUpRight, MapPin } from "lucide-react";
import { portfolioData } from "@/data/portfolioData";
import { GithubIcon, LinkedinIcon } from "../ui/SocialIcons";
import MagneticButton from "../ui/MagneticButton";
import { scrollToTarget } from "@/utils/scroll";

// WebGL only runs in the browser; render porcelain until it's ready.
const LiquidField = dynamic(() => import("../canvas/LiquidField"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 bg-porcelain" />,
});

const EASE = [0.22, 1, 0.36, 1] as const;

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.15 } },
};
const rise: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE } },
};

export default function HeroSection() {
  const { personal } = portfolioData;

  return (
    <section
      id="hero"
      className="relative min-h-[100svh] flex items-start md:items-center overflow-hidden"
    >
      {/* The liquid — fills the section */}
      <LiquidField className="absolute inset-0" />

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="relative z-10 w-full max-w-6xl mx-auto px-5 sm:px-8 pt-8 md:pt-12 lg:pt-20 pb-[calc(env(safe-area-inset-bottom)+120px)] md:pb-28 sm:pb-32 grid lg:grid-cols-[1.25fr_1fr] gap-6 lg:gap-6 lg:items-center"
      >
        {/* ── Text column ── */}
        <div className="max-w-2xl">

          {/* ── MOBILE ONLY: compact portrait + chip row ── */}
          <motion.div
            variants={rise}
            className="flex items-center gap-4 mb-5 md:hidden"
          >
            {/* 96px portrait */}
            <div className="relative shrink-0">
              <div className="glass bg-white/85 rounded-full p-1">
                <div className="relative w-24 h-24 rounded-full overflow-hidden bg-porcelain-deep">
                  <Image
                    src={personal.profileImg}
                    alt="Portrait of Bharath K"
                    fill
                    priority
                    className="object-cover object-top"
                    sizes="96px"
                  />
                </div>
              </div>
            </div>

            {/* Availability chip — wraps to 2 lines if needed */}
            <p className="glass inline-flex items-start gap-2 pl-3 pr-4 py-2 rounded-2xl text-sm text-ink-soft leading-snug">
              <span className="relative flex h-2 w-2 mt-1 shrink-0" aria-hidden="true">
                <span className="motion-safe:animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald opacity-60" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald" />
              </span>
              {personal.availabilityStatus}
            </p>
          </motion.div>

          {/* ── DESKTOP ONLY: availability chip ── */}
          <motion.p
            variants={rise}
            className="hidden md:inline-flex glass items-center gap-2.5 pl-3 pr-4 py-1.5 rounded-full text-sm text-ink-soft mb-6 lg:mb-8"
          >
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="motion-safe:animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald opacity-60" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald" />
            </span>
            {personal.availabilityStatus}
          </motion.p>

          {/* ── Name ── */}
          <h1 className="font-display font-extrabold text-ink text-[clamp(3.5rem,18vw,4.75rem)] md:text-[clamp(3.25rem,13vw,9.75rem)] leading-[0.9]">
            <motion.span variants={rise} className="block">
              Bharath
            </motion.span>
            <motion.span variants={rise} className="block text-indigo">
              K.
            </motion.span>
          </h1>

          {/* ── Role line (mobile only) ── */}
          <motion.p
            variants={rise}
            className="mt-3 text-base text-ink-soft font-medium md:hidden"
          >
            {personal.title}
          </motion.p>

          {/* ── Intro paragraph ── */}
          <motion.p
            variants={rise}
            className="mt-4 md:mt-8 text-base md:text-lg leading-relaxed text-ink-soft max-w-[34ch] text-pretty line-clamp-3 md:line-clamp-none"
          >
            I build AI agents and the full-stack products around them: LangGraph
            workflows, real-time WebRTC systems and web apps that ship.
          </motion.p>

          {/* ── CTAs ── */}
          <motion.div variants={rise} className="mt-6 md:mt-10 flex flex-wrap items-center gap-3">
            <MagneticButton
              onClick={() => scrollToTarget("#projects")}
              variant="primary"
              className="min-h-[48px]"
            >
              See my work
              <ArrowDown className="w-4 h-4" aria-hidden="true" />
            </MagneticButton>
            <MagneticButton
              href={personal.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              variant="secondary"
              className="min-h-[48px]"
            >
              <span className="md:hidden">Resume</span>
              <span className="hidden md:inline">View resume</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </MagneticButton>
          </motion.div>

          {/* ── Location / GitHub / LinkedIn — DESKTOP ONLY ── */}
          <motion.div
            variants={rise}
            className="hidden md:flex mt-12 flex-wrap items-center gap-x-6 gap-y-3 text-sm text-muted"
          >
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-4 h-4" aria-hidden="true" />
              {personal.location}
            </span>
            <a
              href={personal.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-ink transition-colors"
            >
              <GithubIcon className="w-4 h-4" />
              GitHub
            </a>
            <a
              href={personal.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-ink transition-colors"
            >
              <LinkedinIcon className="w-4 h-4" />
              LinkedIn
            </a>
          </motion.div>
        </div>

        {/* ── Large portrait lens — DESKTOP ONLY ── */}
        <motion.div
          variants={{
            hidden: { opacity: 0, scale: 0.9 },
            show: { opacity: 1, scale: 1, transition: { duration: 1.2, ease: EASE, delay: 0.35 } },
          }}
          className="relative hidden md:block justify-self-center lg:justify-self-end"
        >
          <div className="glass bg-white/85 rounded-full p-3 sm:p-4">
            <div className="relative w-56 h-56 sm:w-72 sm:h-72 lg:w-[22rem] lg:h-[22rem] rounded-full overflow-hidden bg-porcelain-deep">
              <Image
                src={personal.profileImg}
                alt="Portrait of Bharath K"
                fill
                priority
                className="object-cover object-top"
                sizes="(max-width: 1024px) 288px, 352px"
              />
              {/* lens highlight */}
              <div
                aria-hidden="true"
                className="absolute inset-0 rounded-full bg-[radial-gradient(120%_80%_at_30%_10%,rgba(255,255,255,0.45),transparent_45%)] pointer-events-none"
              />
            </div>
          </div>
          {/* Opaque backing */}
          <div aria-hidden="true" className="absolute inset-0 rounded-full bg-porcelain -z-10 pointer-events-none" />

          {/* Stat card */}
          <div className="glass bg-white/85 absolute -bottom-4 -bottom-2 -left-10 rounded-2xl px-4 py-3 w-max max-w-[14rem]">
            <p className="font-display text-2xl font-bold text-ink leading-none">
              {portfolioData.projects.filter((p) => p.demoUrl).length}
            </p>
            <p className="text-xs text-ink-soft mt-1">live products, from AI agents to billing systems</p>
          </div>
        </motion.div>
      </motion.div>

      {/* Scroll-down hint — desktop only */}
      <button
        type="button"
        onClick={() => scrollToTarget("#projects")}
        className="hidden md:grid absolute bottom-28 left-1/2 -translate-x-1/2 z-10 w-11 h-11 rounded-full glass place-items-center text-ink-soft hover:text-ink transition-colors cursor-pointer"
        aria-label="Scroll to projects"
      >
        <ArrowDown className="w-4 h-4 motion-safe:animate-bounce" />
      </button>
    </section>
  );
}
