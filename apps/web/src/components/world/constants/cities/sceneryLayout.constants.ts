// Where the scenery models stand on the world map, as the current prototype's buildWorld() puts them
// (artifact version 1796207052-e877, winter 1796207056-da37, its cities grown 1.35 times; since the
// cities became grand houses nothing on a lawn stands in anything else, so the toy blocks, the camera
// and the marquee are set down on the nearest clear spot, and the bunting's poles, the film strip and
// the flower beds go round the houses). Each is its card's own GLB, moved,
// turned (about the up axis, radians) and scaled to fall exactly on the shapes the prototype draws there. The bunting, film strip, flower
// beds and stone bridge are built from the map's own copies, which differ from their cards, so they
// stand as they are (the beds each moved out from Music City's middle as their bed in the prototype
// grew with the city: flower-bed.glb's bed nodes). `fade` is how far the prototype fades a model toward
// the paper in a city that isn't open yet.
//
// The toy blocks are the one exception. The prototype's drawing hides its stacking rings in front of
// the green block, but in 3D the rings went through the block. So in toy-blocks.glb the rings stand
// beside the green block (at 1.16, -0.02 on the card, not 0.95, 0.6), and the set stands where the
// prototype's spacing sets down a set with its rings there, clear of the Game Hall and inside the wall.

// the scenery GLBs (public/models/world-map/<name>.glb)
export enum SceneryModel {
  Bunting = "bunting",
  ToyBlocks = "toy-blocks",
  FlowerBed = "flower-bed",
  FilmStrip = "film-strip",
  Camera = "camera",
  Marquee = "marquee",
  Blueprint = "blueprint",
  Scaffold = "scaffold",
  StoneBridge = "stone-bridge",
}

export type SceneryPlacement = {
  model: SceneryModel;
  position: [number, number, number];
  yaw: number;
  scale: number;
  fade: number;
};

export const SCENERY: SceneryPlacement[] = [
  // Game City
  {
    model: SceneryModel.Bunting,
    position: [-28.8077, 0.035, 24.3095],
    yaw: 0,
    scale: 1,
    fade: 0.05,
  },
  {
    model: SceneryModel.ToyBlocks,
    position: [-26.4926, 0.035, 28.758],
    yaw: 0,
    scale: 1.8,
    fade: 0.05,
  },
  // Music City
  // (its four flower beds grow when the city is pointed at: cities/music/FlowerBeds.tsx, plant by
  // plant from bedLayout.ts)
  { model: SceneryModel.FlowerBed, position: [-14.8254, 0, -34.961], yaw: 0, scale: 1, fade: 0 },
  // Movie City
  {
    model: SceneryModel.FilmStrip,
    position: [19.8325, -0.0229, -0.5299],
    yaw: 0,
    scale: 1,
    fade: 0.05,
  },
  {
    model: SceneryModel.Camera,
    position: [26.5803, 0.035, -2.0196],
    yaw: 0,
    scale: 1.7,
    fade: 0.05,
  },
  {
    model: SceneryModel.Marquee,
    position: [24.0455, 0.035, 3.8335],
    yaw: 0,
    scale: 1.9,
    fade: 0.05,
  },
  // the future-city plot
  {
    model: SceneryModel.Blueprint,
    position: [11.0318, 0.02, 12.9997],
    yaw: 0,
    scale: 1.5,
    fade: 0,
  },
  {
    model: SceneryModel.Scaffold,
    position: [13.5737, 0.02, 12.2094],
    yaw: 0,
    scale: 1.45,
    fade: 0,
  },
  // over the river
  { model: SceneryModel.StoneBridge, position: [-10.8074, 0, -26.1721], yaw: 0, scale: 1, fade: 0 },
];

// the models the winter prototype draws its own way (the bunting's pennants in winter colours, the beds
// a little shorter where the snow lies): in winter each comes from winter-<name>.glb
export const WINTER_MODELS: ReadonlySet<SceneryModel> = new Set([
  SceneryModel.Bunting,
  SceneryModel.FlowerBed,
]);

/** The paper colour the prototype fades the cities that aren't open yet toward (its FADE) */
export const FADE_TO = "#eeece2";
