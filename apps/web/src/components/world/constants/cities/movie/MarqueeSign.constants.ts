// The fixed numbers MarqueeSign.tsx works with: Movie City's name sign, the cinema marquee from its
// lawn (artifact version 1796532636-65e8, marqueeSign: the marquee 1.9 times its card's size, its
// face bare for the city's name, set down where the marquee prop stood).

// the sign's model, made with its foot at the middle of the ground under it
export const SRC = "/models/world-map/marquee-sign.glb";
// where its foot stands on the map (three.js x and z)
export const AT = [23.9784, 3.7663] as const;
// the marquee's cream face: its top left, top right and bottom left corners round the foot, how
// wide and high it is, straight out of it toward the viewer, and how far in front of it the words lie
export const FACE = [
  [-0.86656, 2.09, 1.22931],
  [1.22931, 2.09, -0.86656],
  [-0.86656, 1.235, 1.22931],
] as const;
export const WIDTH = 2.964;
export const HEIGHT = 0.855;
export const OUT = [Math.SQRT1_2, 0, Math.SQRT1_2] as const;
export const LIFT = 0.004;
// the words drawn this many pixels to a unit, sized in U (the face's width over the card's 1.16)
export const PIXELS = 300;
export const U = WIDTH / 1.16;
// The name in red changeable letters on the top rail, the status in dark ones on the rail under it,
// both Arial Black spaced out, each rail a thin line under its letters across most of the face
export const LETTERS = {
  font: "'Arial Black', Impact, sans-serif",
  weight: 900,
  spacing: 0.14,
  name: { size: 0.12 * U, color: "#c33b34" },
  status: { size: 0.075 * U, color: "#3a3335" },
  pad: 0.014 * U,
  gap: 0.035 * U,
  rail: { height: 0.008 * U, color: "#c4b69b", from: 0.04, across: 0.92 },
};
