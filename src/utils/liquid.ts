import type { CSSProperties } from "react";

// Second colour for a card's liquid echo: each accent is paired with its
// opposite on the palette, the same way the hero shader mixes them.
const PAIRS: Record<string, string> = {
  "#4b3fd8": "#e8a317", // indigo  → saffron
  "#e8a317": "#4b3fd8", // saffron → indigo
  "#0b7559": "#e8a317", // emerald → saffron
};

export function liquidStyle(accent: string): CSSProperties {
  const a = accent.toLowerCase();
  return {
    ["--blob-a" as string]: a,
    ["--blob-b" as string]: PAIRS[a] ?? "#e8a317",
  } as CSSProperties;
}
