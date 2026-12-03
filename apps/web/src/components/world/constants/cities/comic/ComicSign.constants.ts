// The fixed numbers ComicSign.tsx works with: the comic page's face, its paint and how its panels pop.

// the page's face on its card (comicBoard(0, 0, 0.15, -22, 1.9, 2.2), artifact version
// 1796207052-e877), its size, and straight out of it (the page leans back 8 degrees on its stand)
export const FACE = [
  [-0.639, 0.7391, 2.3088],
  [0.0878, -0.9731, 2.3088],
  [-0.3623, 0.8565, 0.1698],
] as const;
export const WIDTH = 1.86;
export const HEIGHT = 2.16;
export const OUT = [0.91155, 0.38694, 0.13915] as const;
export const LIFT = 0.005;
// the page sizes everything on the board by its width (--u)
export const U = WIDTH / 1.16;
export const INK = "#3b2a26";
export const PAPER = "#fbf3e2";
export const RED = "#c8664f";
export const GOLD = "#f8dc8a";
export const WHITE = "#ffffff";
// each panel's colour and how dark its halftone dots are: the two on top, then the wide one under them
export const PANELS: [string, number][] = [
  ["#cfe3e6", 0.13],
  ["#f6e2a6", 0.12],
  ["#f2cbc6", 0.11],
];
// the corners of the burst behind the "!", as shares (%) of its square
export const STAR: [number, number][] = [
  [50, 0],
  [61, 30],
  [95, 20],
  [72, 47],
  [100, 62],
  [66, 68],
  [72, 100],
  [50, 76],
  [28, 100],
  [34, 68],
  [0, 62],
  [28, 47],
  [5, 20],
  [39, 30],
];
// The prototype's SIGNS3D.comic: while Comic City is pointed at, each panel pops in from half its size
// (POP s, overshooting), GAP s after the one before; the status in the corner goes at TAG s (over FADE
// s) as "Coming soon!" bursts in at SOON s (over SOON_IN s), and at TIME s it all settles back
export const POP = 0.38;
export const GAP = 0.22;
export const TAG = 0.6;
export const FADE = 0.2;
export const SOON = 0.8;
export const SOON_IN = 0.5;
export const TIME = 3.2;
export const PLAY = TIME + FADE;
// the easings, as the page's CSS cubic-bezier timings
export const POP_CURVE = [0.3, 1.6, 0.6, 1] as const;
export const BURST_CURVE = [0.3, 1.8, 0.6, 1] as const;
export const EASE_CURVE = [0.25, 0.1, 0.25, 1] as const;
// what bursts onto the wide panel, and what the first panel's speech bubble says
export const SOON_WORDS = "Coming soon!";
export const BUBBLE_WORDS = "…";
export const BANG = "!";
