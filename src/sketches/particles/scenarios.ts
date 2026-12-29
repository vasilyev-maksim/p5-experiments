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
      yield changePreset("0", { params: { TRACE: 50 } });
      yield delay(1000);
      yield changePreset("1", { params: { TRACE: 50 } });
      yield delay(1000);
      yield paramChange("RADIUS", 300);
      yield paramChange("PARTICLE_SIZE", 4);
      yield delay(1000);
      yield paramChange("PARTICLE_VELOCITY", 6);
      yield paramChange("PARTICLE_LIFETIME", 40);
      yield delay(2000);
      // yield paramChange("ROTATION_SPEED", 30);
      yield paramChange("FREQUENCY", 2);
      yield delay(2000);
      yield paramChange("FREQUENCY", 3);
      yield delay(2000);
      yield paramChange("RADIUS", 150);
      yield delay(2000);
      yield paramChange("TRACE", 4);
      yield paramChange("FREQUENCY", 2);
      yield paramChange("PARTICLE_LIFETIME", 80);
      yield delay(1000);

      for (const [x, d] of [
        [4, 1000],
        [2, 500],
        [1, 1000],
        [4, 500],
        [7, 500],
        [5, 1000],
        [8, 500],
      ]) {
        yield paramChange("PARTICLE_VELOCITY", x);
        yield delay(d);
      }

      yield paramChange("CIRCLE_COUNT", 2);
      yield delay(1500);
      yield paramChange("ROTATION_DIRECTION", 2);
      yield delay(1500);
      yield paramChange("PARTICLE_VELOCITY", 3);
      yield delay(2000);
      yield paramChange("CIRCLE_COUNT", 1);
      yield delay(2000);
      yield paramChange("PARTICLE_SIZE", 6);
      yield paramChange("TRACE", 80);
      yield delay(1000);
      yield paramChange("PARTICLE_SIZE", 3);
      yield paramChange("RADIUS", 400);
      yield paramChange("TRACE", 80);
      yield delay(1000);
      yield paramChange("PARTICLE_SIZE", 3);
      yield paramChange("RADIUS", 100);
      yield paramChange("TRACE", 80);
      yield delay(500);
      yield paramChange("RADIUS", 200);
      yield paramChange("TRACE", 100);
      yield delay(300);
      yield paramChange("RADIUS", 30);
      yield delay(1500);
      yield paramChange("PARTICLE_SIZE", 0);
      yield delay(2500);
      yield paramChange("PARTICLE_SIZE", 3);
      yield paramChange("PARTICLE_VELOCITY", 30);
      yield paramChange("FREQUENCY", 3);
      yield delay(2000);
      yield paramChange("PARTICLE_LIFETIME", 500);
      yield paramChange("PARTICLE_VELOCITY", 1);
      yield paramChange("PARTICLE_SIZE", 2);
      yield delay(3000);
      yield paramChange("PARTICLE_SIZE", 0);
    },
  },
];
