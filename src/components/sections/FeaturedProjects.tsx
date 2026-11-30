"use client";

import React, { useState } from "react";
import { portfolioData } from "@/data/portfolioData";
import { Project } from "@/types";
import ProjectCard, { type ProjectCardSize } from "../ui/ProjectCard";
import ArchitectureModal from "../ui/ArchitectureModal";
import { GithubIcon } from "../ui/SocialIcons";

// Flagship first and wide; balance trailing cards so rows stay filled across breakpoints.
const sizeFor = (i: number, n: number): ProjectCardSize => {
  if (i === 0) return "wide";
  const rem = (n - 2) % 3;
  if (rem === 1 && i === n - 1) return "full";
  if (rem === 2 && i >= n - 2) return "half";
  return "narrow";
};

export default function FeaturedProjects() {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const projects = portfolioData.projects;

  const open = (project: Project) => {
    setSelectedProject(project);
    setModalOpen(true);
  };

  const close = () => {
    setModalOpen(false);
  };

  return (
    <section id="projects" className="relative z-10 scroll-mt-20 py-16 md:py-24 lg:py-32 px-5 sm:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="grid md:grid-cols-[1.4fr_1fr] gap-4 md:gap-6 items-end mb-8 md:mb-14">
          <h2 className="section-title">Selected work</h2>
          <p className="lede md:justify-self-end">
            {projects.length} products I designed and built end to end, from LangGraph agents to
            real-time hardware and billing systems. Open any card for the full case study.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-5">
          {projects.map((project, i) => (
            <ProjectCard
              key={project.id}
              project={project}
              size={sizeFor(i, projects.length)}
              onOpenModal={open}
            />
          ))}
        </div>

        <p className="mt-10 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted">
          Source code and architecture notes are available on request.
          <a
            href={portfolioData.personal.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-semibold text-ink hover:text-indigo transition-colors"
          >
            <GithubIcon className="w-4 h-4" />
            Browse my GitHub
          </a>
        </p>
      </div>

      <ArchitectureModal project={selectedProject} isOpen={modalOpen} onClose={close} />
    </section>
  );
}
