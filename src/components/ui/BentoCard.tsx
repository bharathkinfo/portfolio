import React from "react";
import { Capability } from "@/types";
import TechBadge from "./TechBadge";
import { Cpu, BrainCircuit, Radio, Workflow, Layers, Sparkles } from "lucide-react";
import { liquidStyle } from "@/utils/liquid";

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Cpu,
  BrainCircuit,
  Radio,
  Workflow,
  Layers,
};

// One cell of the expertise panel. Cells share a single glass sheet and are
// separated by hairlines, so they read as one body of work, not four cards.
export default function BentoCard({ capability }: { capability: Capability }) {
  const Icon = ICONS[capability.icon] ?? Sparkles;

  return (
    <div className="p-7 sm:p-9 flex flex-col">
      <span
        style={liquidStyle(capability.accent)}
        className="liquid-chip w-12 h-12 rounded-2xl grid place-items-center"
        aria-hidden="true"
      >
        <span className="relative w-8 h-8 rounded-xl bg-white/85 grid place-items-center">
          <Icon className="w-4 h-4 text-ink" />
        </span>
      </span>

      <h3 className="mt-6 font-display text-2xl font-bold tracking-tight text-ink leading-tight">
        {capability.title}
      </h3>
      <p className="mt-3 text-ink-soft leading-relaxed max-w-[52ch]">{capability.description}</p>

      <div className="mt-6 flex flex-wrap gap-1.5">
        {capability.tags.map((tag) => (
          <TechBadge key={tag} name={tag} accent={capability.accent} />
        ))}
      </div>
    </div>
  );
}
