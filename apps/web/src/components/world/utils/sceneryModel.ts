import { type SceneryModel, WINTER_MODELS } from "../constants/cities/sceneryLayout.constants";
import { bySeason } from "./season";

export const sceneryModelSrc = (model: SceneryModel) =>
  bySeason(
    `/models/${model}.glb`,
    WINTER_MODELS.has(model) ? `/models/winter-${model}.glb` : `/models/${model}.glb`,
  );
