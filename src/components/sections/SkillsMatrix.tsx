import React from "react";
import { portfolioData } from "@/data/portfolioData";

// A plain index of tools, one row per area. No cards: this section is for
// scanning, so it stays flat and quiet next to the project cards above.
export default function SkillsMatrix() {
  return (
    <section id="skills" className="relative z-10 scroll-mt-20 py-24 sm:py-32 px-5 sm:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="grid md:grid-cols-[1.4fr_1fr] gap-6 items-end mb-14">
          <h2 className="section-title">Tools I use daily</h2>
          <p className="lede md:justify-self-end">
            The stack behind the work above. Filled chips are the ones I reach for first.
          </p>
        </div>

        <dl className="border-t border-line">
          {portfolioData.skills.map((cat) => (
            <div
              key={cat.categoryName}
              className="grid md:grid-cols-[16rem_1fr] gap-4 md:gap-10 py-7 border-b border-line"
            >
              <dt className="font-display text-xl font-bold tracking-tight text-ink">
                {cat.categoryName}
              </dt>
              <dd className="flex flex-wrap gap-2">
                {cat.skills.map((skill) => {
                  const primary = skill.level === "Expert";
                  return (
                    <span
                      key={skill.name}
                      className={
                        primary
                          ? "px-3.5 py-1.5 rounded-full text-sm font-medium bg-ink text-white"
                          : "px-3.5 py-1.5 rounded-full text-sm font-medium bg-white border border-line text-ink-soft"
                      }
                    >
                      {skill.name}
                      {primary && <span className="sr-only"> (primary skill)</span>}
                    </span>
                  );
                })}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
