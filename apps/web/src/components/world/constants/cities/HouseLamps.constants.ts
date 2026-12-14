// The fixed values HouseLamps.tsx works with: the street lamps by the houses' doors (the prototype's
// LAMPS3D, artifact version 1796532636-65e8).

// Each lamp is lit to begin with, and a click on it puts it out, another lights it again. Lit, its
// glass glows: a bright core and a soft halo round the lantern (CORE and HALO times as wide as its
// glass is high), in COLOR, GLOW strong, and a round pool of light on the ground round its foot (POOL
// times its height across each way, POOL_MOST strong), breathing a little as a gas flame does
// (FLICKER, two waves at RATES a second beating together). Lighting up, it catches with a few quick flickers (CATCHES of them) over LIGHT s before it
// burns steady; going out, it fades over FADE s. A lamp first lights as its house comes up with the
// opening's wave
export const LAMPS = {
  core: 2.2,
  halo: 6.5,
  color: "#ffc46b",
  glow: 0.85,
  pool: 1.05,
  poolColor: "#ffb45a",
  poolMost: 0.5,
  flicker: 0.07,
  rates: [9, 5.3],
  catches: 7,
  catchDepth: 0.55,
  light: 0.75,
  fade: 0.45,
  change: 0.004,
};
// the order the glows are drawn in (the halo under the core), and the pool just over the ground
export const ORDER = { pool: 2, halo: 5, core: 6 };
export const POOL_LIFT = 0.01;
// A click counts on the lantern or the post (a column round the lamp as wide as its lantern, REACH
// times, and at least WIDEST), and not after a drag of more than DRAG px
export const HIT = { reach: 1.3, widest: 0.14, drag: 4 };
