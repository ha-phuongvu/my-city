// The fixed values Houses.tsx works with: where the house models come from, the lawns' hit discs, the
// flags' wave, the clock, the lettering, the doors and the cinema's sun rays (artifact version
// 1796532636-65e8, winter 1796532640-173a).

import { Color } from "three";
import { bySeason } from "../../utils/season";

// the house models' folder and, in winter, the prefix of their winter copies (the winter prototype
// paints some of their pieces its own colours)
export const MODELS = "/models/world-map/";
export const SEASON_PREFIX = bySeason("", "winter-");

// Pointing anywhere on a city's walled lawn counts as pointing at the city (the prototype's
// .city-hit, the lawn's circle reaching this much further than its lawn), lying this high
export const LAWN_ROOM = 0.3;
export const LAWN_Y = 0.03;

// The houses' flags and banners fly as the prototype's 3D world flies them (its FLAGS3D): each
// model carries `phases` shapes of the cloth round one wave, played round every `period` s, each
// flag `step` s slower than the one before it and `lead` s ahead of it, so no two move together (the
// flags counted house by house, `each` to a house: none carries more)
export const FLAGS = { phases: 30, period: 0.9, step: 0.07, lead: 0.3, each: 4 };

// The Grand Library's clock keeps the real time (the prototype's clocks3D): its minute hand is drawn
// at twelve and its hour hand at three, and both turn clockwise as the dial is seen
export const HOUR_HAND_DRAWN_AT = Math.PI / 2;

// The lettering on the houses (their signs, the cinema's blade and its playbill): each label's lines
// are laid out in a box LABEL_WIDTH wide, drawn LABEL_SCALE times as many pixels, standing LABEL_LIFT
// out from the face it is painted on, and faded toward the paper as much as its house
export const LABEL_WIDTH = 100;
export const LABEL_SCALE = 12;
export const LABEL_LIFT = 0.006;
export const LABEL_WEIGHT = 700;
export const PAPER = new Color("#eeece2");

// Each house's doors open while the pointer is in its city and shut when it leaves (the prototype's
// DOORS3D.hover), taking `time` s either way, eased in and out: doors opening into the street turn
// `out` round their hinges, the library's, opening into its hall, `turn`. A revolving door turns
// instead, slowly (`speed` radians a second, getting up to it or stopping over `ease` s), and the
// room behind it always shows once its house has come up with the opening's wave
export const DOORS = { time: 0.9, out: 1.25, turn: 1.4, speed: 0.8, ease: 1.4, open: 0.001 };

// The Picture Palace tower's sun rays light up in turn from left to right (the prototype's CHASE3D),
// one every `step` s, the one before fading out over `tail` steps (fully lit until `hold` of a step
// behind), `lit` while lit and their own gold when out; once their house has come up with the wave
export const CHASE = { step: 0.32, tail: 1.6, hold: 0.15, lit: "#fff7d6", change: 0.01 };

// a vertex colour's full strength in the house models, whose colours are kept as 16-bit numbers
export const FULL = 65535;
