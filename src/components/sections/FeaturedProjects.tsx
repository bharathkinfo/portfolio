"use client";

import React, { useState } from "react";
import { portfolioData } from "@/data/portfolioData";
import { Project } from "@/types";
import ProjectCard, { type ProjectCardSize } from "../ui/ProjectCard";
import ArchitectureModal from "../ui/ArchitectureModal";
import { GithubIcon } from "../ui/SocialIcons";

// Flagship first and wide; a lone card left over at the end runs full width.
const sizeFor = (i: number, n: number): ProjectCardSize => {
  if (i === 0) return "wide";
  if (i === n - 1 && (n - 2) % 3 === 1) return "full";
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
    setTimeout(() => setSelectedProject(null), 300);
  };

  return (
    <section id="projects" className="relative z-10 py-24 sm:py-32 px-5 sm:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="grid md:grid-cols-[1.4fr_1fr] gap-6 items-end mb-14">
          <h2 className="section-title">Selected work</h2>
          <p className="lede md:justify-self-end">
            {projects.length} products I designed and built end to end, from LangGraph agents to
            real-time hardware and billing systems. Open any card for the full case study.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-6 gap-5">
          {projects.map((project, i) => (
            <ProjectCard
              key={project.id}
              project={project}
              size={sizeFor(i, projects.length)}
              index={i % 3}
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
