// The fixed values houseRoom.ts works with: how the rooms behind the city houses' doors are lit
// (the prototype's DOORS3D, artifact version 1796532636-65e8).

// what the light lying on a floor, a table or a wall comes from (the `pool` its model marks)
export enum LightPool {
  Lamp = "lamp",
  Desk = "desk",
  Window = "window",
  Sill = "sill",
}

// The room's own lamps, desk lamps and window glow, a soft round light round each (its size and
// strength come with the model), in COLOR
export const GLOW = { color: "#ffd99a", order: 5 };

// The light lying where the lamps and the window throw it, soft and round, this strong for each
export const POOL = {
  color: "#ffd59a",
  order: 3,
  strength: {
    [LightPool.Lamp]: 0.4,
    [LightPool.Desk]: 0.5,
    [LightPool.Window]: 0.55,
    [LightPool.Sill]: 0.35,
  },
};

// The library's light out of its doorway onto the porch, brightest at the door (MOST, while its doors
// are wide open), fading out along the porch and to its sides
export const SPILL = { color: "#ffcf8a", most: 0.55, order: 2 };

// the soft round light's picture, and the spill's (TALL pixels along the porch, WIDE across it)
export const ROUND = {
  size: 128,
  stops: [
    [0, "rgba(255,255,255,1)"],
    [0.3, "rgba(255,255,255,0.5)"],
    [1, "rgba(255,255,255,0)"],
  ],
} as const;
export const SPILL_PICTURE = {
  wide: 64,
  tall: 128,
  fade: [0.45, 0.45],
  sides: [0.3, 0.7],
} as const;
