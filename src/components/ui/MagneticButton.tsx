"use client";

import React, { useState, ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/utils/cn";

interface MagneticButtonProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  href?: string;
  target?: string;
  rel?: string;
  type?: "button" | "submit";
  disabled?: boolean;
  variant?: "primary" | "secondary" | "ghost";
}

const base =
  "relative inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full text-sm font-semibold transition-colors duration-300 cursor-pointer select-none disabled:opacity-60 disabled:cursor-not-allowed";

const variants = {
  primary: "bg-indigo text-white hover:bg-indigo-deep shadow-[0_10px_30px_-12px_rgba(75,63,216,0.6)]",
  secondary: "glass text-ink hover:bg-white/80",
  ghost: "text-ink-soft hover:text-ink hover:bg-ink/[0.05]",
};

// A real <button> or <a> that leans toward the cursor. Keyboard and screen
// reader behaviour stay native; the pull only follows a mouse.
export default function MagneticButton({
  children,
  className,
  onClick,
  href,
  target,
  rel,
  type = "button",
  disabled,
  variant = "primary",
}: MagneticButtonProps) {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const reduce = useReducedMotion();

  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (reduce || disabled || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    setPos({
      x: (e.clientX - (r.left + r.width / 2)) * 0.25,
      y: (e.clientY - (r.top + r.height / 2)) * 0.25,
    });
  };
  const reset = () => setPos({ x: 0, y: 0 });

  const shared = {
    onPointerMove,
    onPointerLeave: reset,
    animate: reduce || disabled ? { x: 0, y: 0 } : { x: pos.x, y: pos.y },
    transition: { type: "spring" as const, stiffness: 180, damping: 15, mass: 0.12 },
    className: cn(base, variants[variant], className),
  };

  if (href) {
    return (
      <motion.a href={href} target={target} rel={rel} onClick={onClick} {...shared}>
        {children}
      </motion.a>
    );
  }

  return (
    <motion.button type={type} onClick={onClick} disabled={disabled} {...shared}>
      {children}
    </motion.button>
  );
}
