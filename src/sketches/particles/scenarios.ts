import type { IScenario } from "@/models";
import { changePresetFactory, delay, paramChangeFactory } from "@/utils/sketch";
import { presets } from "./presets";
import { type Controls } from "./controls";

const changePreset = changePresetFactory(presets);
const paramChange = paramChangeFactory<Controls>();

export const scenarios: IScenario[] = [
  {
    name: "video",
    fn: function* () {
      yield changePreset("2", { params: { PARTICLE_VELOCITY: 3 } });
      yield delay(1000);
      for (const x of [20, 5, 7, 4, 25, 7, 28, 3, 15, 30, 1, 15, 2]) {
        yield paramChange("PARTICLE_VELOCITY", x);
        yield delay(500);
        yield paramChange("ROTATION_SPEED", x);
        yield delay(500);
        yield paramChange("BASE_RADIUS", x * 20);
        yield delay(500);
      }
      // for (const x of [20, 5, 7, 4, 25, 7, 28, 3, 15, 30, 1, 15, 2]) {
      //   yield delay(500);
      // }
      // yield paramChange("PARTICLE_VELOCITY", 5);
      // yield delay(500);
      // yield paramChange("PARTICLE_VELOCITY", 20);
      // yield delay(500);
      // yield paramChange("PARTICLE_VELOCITY", 10);
      // yield changePreset("2");
    },
  },
];
