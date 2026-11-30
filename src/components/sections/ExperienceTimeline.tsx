import React from "react";
import { portfolioData } from "@/data/portfolioData";

// A real sequence, so it gets a real timeline: dates on the left, a single
// line, and each role on the right. Newest first; education closes it.
export default function ExperienceTimeline() {
  const items = [
    ...portfolioData.experience.map((e) => ({
      key: e.company,
      period: e.period,
      title: e.role,
      org: e.company,
      body: e.description,
      points: e.keyAchieved,
      accent: e.accent,
    })),
    {
      key: "education",
      period: "2022 – 2026",
      title: "B.E. Computer Science Engineering",
      org: "M.A.M College of Engineering and Technology",
      body: "Data structures, algorithms, networks, databases and AI. CGPA 8.0, with national-level wins in debugging and full-stack contests along the way.",
      points: [] as string[],
      accent: "#0b7559",
    },
  ];

  return (
    <section id="experience" className="relative z-10 scroll-mt-20 py-24 sm:py-32 px-5 sm:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="grid md:grid-cols-[1.4fr_1fr] gap-6 items-end mb-14">
          <h2 className="section-title">Where I&apos;ve worked</h2>
          <p className="lede md:justify-self-end">
            Internships where I shipped real features, and the degree behind them.
          </p>
        </div>

        <ol className="relative">
          {items.map((item, i) => (
            <li
              key={item.key}
              className="relative grid md:grid-cols-[12rem_1fr] gap-2 md:gap-12 pb-12 last:pb-0"
            >
              {/* line + node anchored on li so mobile & desktop stay continuous */}
              {i < items.length - 1 && (
                <span
                  aria-hidden="true"
                  className="absolute left-[7px] md:left-[calc(15rem+7px)] top-3 -bottom-1.5 w-px bg-line"
                />
              )}
              <span
                aria-hidden="true"
                className="absolute left-0 md:left-[15rem] top-1.5 w-[15px] h-[15px] rounded-full ring-4 ring-porcelain"
                style={{ backgroundColor: item.accent }}
              />

              <p className="pl-8 md:pl-0 text-sm font-medium text-muted md:text-right md:pt-1.5">
                {item.period}
              </p>

              <div className="pl-8 md:pl-10">
                <h3 className="font-display text-2xl sm:text-[1.75rem] font-bold tracking-tight text-ink leading-tight">
                  {item.title}
                </h3>
                <p className="mt-1 text-ink-soft font-medium">{item.org}</p>
                <p className="mt-4 text-ink-soft leading-relaxed max-w-[62ch]">{item.body}</p>

                {item.points.length > 0 && (
                  <ul className="mt-4 space-y-2 max-w-[62ch]">
                    {item.points.map((pt) => (
                      <li key={pt} className="flex gap-3 text-ink-soft leading-relaxed">
                        <span aria-hidden="true" className="mt-2.5 w-1.5 h-1.5 rounded-full bg-ink/40 shrink-0" />
                        {pt}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
