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

// One orchestrated page-load sequence; nothing else on the page auto-animates.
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
      className="relative min-h-[100svh] flex items-center overflow-hidden"
    >
      {/* The liquid — fills the section, fades to porcelain behind the text */}
      <LiquidField className="absolute inset-0" />

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="relative z-10 w-full max-w-6xl mx-auto px-5 sm:px-8 pt-12 sm:pt-16 lg:pt-20 pb-28 sm:pb-32 grid lg:grid-cols-[1.25fr_1fr] gap-8 sm:gap-10 lg:gap-6 items-center"
      >
        {/* ── Text ── */}
        <div className="max-w-2xl">
          <motion.p
            variants={rise}
            className="glass inline-flex items-center gap-2.5 pl-3 pr-4 py-1.5 rounded-full text-sm text-ink-soft mb-6 lg:mb-8"
          >
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="motion-safe:animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald opacity-60" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald" />
            </span>
            {personal.availabilityStatus}
          </motion.p>

          <h1 className="font-display font-extrabold text-ink text-[clamp(3.25rem,13vw,9.75rem)]">
            <motion.span variants={rise} className="block">
              Bharath
            </motion.span>
            <motion.span variants={rise} className="block text-indigo">
              K.
            </motion.span>
          </h1>

          <motion.p
            variants={rise}
            className="mt-8 text-lg sm:text-xl leading-relaxed text-ink-soft max-w-[34ch] text-pretty"
          >
            I build AI agents and the full-stack products around them: LangGraph
            workflows, real-time WebRTC systems and web apps that ship.
          </motion.p>

          <motion.div variants={rise} className="mt-10 flex flex-wrap items-center gap-3">
            <MagneticButton onClick={() => scrollToTarget("#projects")} variant="primary">
              See my work
              <ArrowDown className="w-4 h-4" aria-hidden="true" />
            </MagneticButton>
            <MagneticButton
              href={personal.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              variant="secondary"
            >
              View resume
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </MagneticButton>
          </motion.div>

          <motion.div
            variants={rise}
            className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-muted"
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

        {/* ── Portrait in a glass lens floating on the liquid ── */}
        <motion.div
          variants={{
            hidden: { opacity: 0, scale: 0.9 },
            show: { opacity: 1, scale: 1, transition: { duration: 1.2, ease: EASE, delay: 0.35 } },
          }}
          className="relative order-first lg:order-none justify-self-center lg:justify-self-end"
        >
          <div className="glass bg-white/85 rounded-full p-3 sm:p-4">
            <div className="relative w-56 h-56 sm:w-72 sm:h-72 lg:w-[22rem] lg:h-[22rem] rounded-full overflow-hidden bg-porcelain-deep">
              <Image
                src={personal.profileImg}
                alt="Portrait of Bharath K"
                fill
                priority
                className="object-cover object-top"
                sizes="(max-width: 640px) 224px, (max-width: 1024px) 288px, 352px"
              />
              {/* lens highlight */}
              <div
                aria-hidden="true"
                className="absolute inset-0 rounded-full bg-[radial-gradient(120%_80%_at_30%_10%,rgba(255,255,255,0.45),transparent_45%)] pointer-events-none"
              />
            </div>
          </div>
          {/* Opaque backing so the LiquidField doesn't bleed through the glass ring */}
          <div aria-hidden="true" className="absolute inset-0 rounded-full bg-porcelain -z-10 pointer-events-none" />

          <div className="glass bg-white/85 absolute -bottom-4 left-1/2 -translate-x-1/2 sm:translate-x-0 sm:-bottom-2 sm:-left-10 rounded-2xl px-4 py-3 w-max max-w-[14rem]">
            <p className="font-display text-2xl font-bold text-ink leading-none">
              {portfolioData.projects.filter((p) => p.demoUrl).length}
            </p>
            <p className="text-xs text-ink-soft mt-1">live products, from AI agents to billing systems</p>
          </div>
        </motion.div>
      </motion.div>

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
