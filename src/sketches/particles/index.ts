import type { ISketch } from "../../models";
import { controls, type Controls } from "./controls";
import { factory } from "./factory";
import { presets } from "./presets";
import { scenarios } from "./scenarios";

export const sketch: ISketch<Controls> = {
  factory,
  id: "particles",
  name: "particles",
  preview: {
    sizeInPercents: 45,
  },
  // randomSeed: 44,
  controls,
  presets,
  type: "draft",
  scenarios
};
