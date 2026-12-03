// The fixed values Houses.tsx works with: where the house models come from, the lawns' hit discs, the
// flags' wave, the clock and the lettering.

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
