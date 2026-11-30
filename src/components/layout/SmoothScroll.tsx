"use client";

import { useEffect, ReactNode } from "react";
import Lenis from "lenis";
import { MotionConfig } from "framer-motion";
import { setLenis } from "@/utils/scroll";

export default function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lenis: Lenis | null = null;
    let frameId = 0;

    const start = () => {
      if (mq.matches || lenis) return;
      lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: "vertical",
        gestureOrientation: "vertical",
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 2,
      });

      setLenis(lenis);

      const raf = (time: number) => {
        lenis?.raf(time);
        frameId = requestAnimationFrame(raf);
      };

      frameId = requestAnimationFrame(raf);
    };

    const stop = () => {
      cancelAnimationFrame(frameId);
      frameId = 0;
      setLenis(null);
      lenis?.destroy();
      lenis = null;
    };

    const onChange = () => {
      if (mq.matches) stop();
      else start();
    };

    start();
    mq.addEventListener("change", onChange);

    return () => {
      mq.removeEventListener("change", onChange);
      stop();
    };
  }, []);

  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
