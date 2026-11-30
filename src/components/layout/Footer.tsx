"use client";

import React from "react";
import { portfolioData } from "@/data/portfolioData";
import { Mail, ArrowUp } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "../ui/SocialIcons";
import { scrollToTarget } from "@/utils/scroll";

export default function Footer() {
  const { personal } = portfolioData;

  const links = [
    { label: "GitHub", href: personal.github, icon: <GithubIcon className="w-4 h-4" /> },
    { label: "LinkedIn", href: personal.linkedin, icon: <LinkedinIcon className="w-4 h-4" /> },
    { label: "Email", href: `mailto:${personal.email}`, icon: <Mail className="w-4 h-4" /> },
  ];

  return (
    <footer
      className="relative z-10 px-5 sm:px-8 pt-6"
      style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 120px)" }}
    >
      <div className="max-w-6xl mx-auto border-t border-line pt-8 flex flex-col sm:flex-row items-center justify-between gap-6 text-sm text-muted">
        <p>
          © <span suppressHydrationWarning>{new Date().getFullYear()}</span> {personal.name}. Designed and built in {personal.location.split(",")[0]}.
        </p>

        <div className="flex items-center gap-2">
          {links.map((l) => (
            <a
              key={l.label}
              href={l.href}
              target={l.href.startsWith("http") ? "_blank" : undefined}
              rel={l.href.startsWith("http") ? "noopener noreferrer" : undefined}
              aria-label={l.label}
              className="w-10 h-10 rounded-full grid place-items-center text-ink-soft border border-line bg-white hover:text-indigo hover:border-indigo/30 transition-colors"
            >
              {l.icon}
            </a>
          ))}
          <button
            onClick={() => scrollToTarget(0)}
            aria-label="Back to top"
            className="ml-2 w-10 h-10 rounded-full grid place-items-center text-white bg-ink hover:bg-indigo transition-colors cursor-pointer"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        </div>
      </div>
    </footer>
  );
}
