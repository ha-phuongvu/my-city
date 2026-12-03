// The world map, as laid out in the "My City in Summer" prototype (its buildWorld(), run to get
// every seeded position). three.js units: x and z on the ground, y up, the fountain at the origin.
// Colors are the prototype's base colors before lighting.

export type XZ = [x: number, z: number];

// the five cities
export enum CityId {
  Story = "story",
  Music = "music",
  Movie = "movie",
  Game = "game",
  Comic = "comic",
}

// each city's grand house (public/models/world-map/<name>.glb, and winter-<name>.glb in winter)
export enum HouseModel {
  GrandLibrary = "grand-library",
  OperaHouse = "opera-house",
  PicturePalace = "picture-palace",
  GameHall = "game-hall",
  PaperTheatre = "paper-theatre",
}

export type City = {
  id: CityId;
  open: boolean;
  center: XZ;
  /** its grand house: the model, and where its foot stands on the ground */
  house: { model: HouseModel; at: XZ };
  /** how far its walled lawn reaches from its middle (the prototype's padOf) */
  lawn: number;
};

// Five cities round the World Plaza, where the prototype's world map has them (its CITY_ANGLE; artifact
// version 1796207052-e877, winter 1796207056-da37). Story City and Music City are open. Each city is
// one grand house standing on its lawn where its symbol used to float (the prototype's placeHouse: its
// HOUSE model scaled HOUSE_K 1.75 about its footprint's middle, at symbolAt, Music City's 1.4 back from
// the middle of its lawn). Each house GLB is exported in its own frame, its origin at that spot on the
// ground, with the cities that open later already faded toward the paper. A lawn reaches 6.75, or
// further when its house needs the room (its furthest reach + HOUSE_ROOM 0.45).
export const CITIES: City[] = [
  {
    id: CityId.Story,
    open: true,
    center: [-11.95, -11.95],
    house: { model: HouseModel.GrandLibrary, at: [-11.9501, -11.9501] },
    lawn: 7.6283,
  },
  {
    id: CityId.Music,
    open: true,
    center: [-14.9102, -35.837],
    house: { model: HouseModel.OperaHouse, at: [-15.9001, -36.827] },
    lawn: 7.6363,
  },
  {
    id: CityId.Movie,
    open: false,
    center: [22.1865, -0.7748],
    house: { model: HouseModel.PicturePalace, at: [22.1865, -0.7748] },
    lawn: 6.75,
  },
  {
    id: CityId.Game,
    open: false,
    center: [-28.5602, 24.557],
    house: { model: HouseModel.GameHall, at: [-28.5602, 24.557] },
    lawn: 7.0566,
  },
  {
    id: CityId.Comic,
    open: false,
    center: [-47.856, -3.7411],
    house: { model: HouseModel.PaperTheatre, at: [-47.856, -3.7411] },
    lawn: 6.75,
  },
];
