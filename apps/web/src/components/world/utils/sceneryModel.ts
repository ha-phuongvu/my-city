import { type SceneryModel, WINTER_MODELS } from "../constants/cities/sceneryLayout.constants";
import { bySeason } from "./season";

export const sceneryModelSrc = (model: SceneryModel) =>
  bySeason(
    `/models/world-map/${model}.glb`,
    WINTER_MODELS.has(model)
      ? `/models/world-map/winter-${model}.glb`
      : `/models/world-map/${model}.glb`,
  );
