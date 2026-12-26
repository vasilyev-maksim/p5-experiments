import type { IPreset } from "@/models";
import type { Controls } from "./controls";

export const presets: IPreset<Controls>[] = [
  {
    params: {
      DIAMETER: 5,
      TRACE: 100,
      BASE_RADIUS: 100,
      CIRCLE_COUNT: 3,
      PARTICLE_VELOCITY: 10,
      FREQUENCY: 6,
      PARTICLE_LIFETIME: 100,
    },
    timeDelta: 1,
    name: "0",
  },
  {
    params: {
      DIAMETER: 1,
      TRACE: 4,
      BASE_RADIUS: 153,
      CIRCLE_COUNT: 1,
      PARTICLE_VELOCITY: 10,
      FREQUENCY: 6,
      PARTICLE_LIFETIME: 100,
    },
    timeDelta: 1,
    name: "1",
  },
  {
    params: {
      DIAMETER: 3,
      TRACE: 100,
      BASE_RADIUS: 300,
      CIRCLE_COUNT: 2,
      PARTICLE_VELOCITY: 8,
      FREQUENCY: 1,
      PARTICLE_LIFETIME: 100,
    },
    name: "2",
    timeDelta: 1,
  },
];
