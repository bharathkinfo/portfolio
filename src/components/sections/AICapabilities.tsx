import React from "react";
import { portfolioData } from "@/data/portfolioData";
import BentoCard from "../ui/BentoCard";

export default function AICapabilities() {
  return (
    <section id="capabilities" className="relative z-10 scroll-mt-20 py-16 md:py-24 lg:py-32 px-5 sm:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="grid md:grid-cols-[1.4fr_1fr] gap-4 md:gap-6 items-end mb-8 md:mb-14">
          <h2 className="section-title">What I work on</h2>
          <p className="lede md:justify-self-end">
            Systems that are intelligent, fast and dependable, from autonomous agents to the
            web products people actually use.
          </p>
        </div>

        <div className="glass rounded-[var(--radius-glass)] grid md:grid-cols-2 divide-y divide-line md:divide-y-0 md:[&>*:nth-child(-n+2)]:border-b md:[&>*:nth-child(odd)]:border-r md:[&>*]:border-line">
          {portfolioData.capabilities.map((cap) => (
            <BentoCard key={cap.id} capability={cap} />
          ))}
        </div>
      </div>
    </section>
  );
}
