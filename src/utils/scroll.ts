import type Lenis from "lenis";

// Shared Lenis instance so in-page navigation goes through the same smooth
// scroller instead of fighting it with native scrollIntoView.
let lenisInstance: Lenis | null = null;

export function setLenis(instance: Lenis | null) {
  lenisInstance = instance;
}

export function stopLenis() {
  lenisInstance?.stop();
}

export function startLenis() {
  lenisInstance?.start();
}

export function scrollToTarget(target: string | number) {
  const prefersReduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (lenisInstance) {
    lenisInstance.scrollTo(target, {
      offset: typeof target === "string" ? -80 : 0,
      immediate: prefersReduced,
    });
    return;
  }

  const behavior: ScrollBehavior = prefersReduced ? "auto" : "smooth";
  if (typeof target === "number") {
    window.scrollTo({ top: target, behavior });
    return;
  }
  document.querySelector(target)?.scrollIntoView({ behavior });
}
