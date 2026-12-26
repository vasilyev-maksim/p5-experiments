import type { IControls } from "@/models";

export type Controls = typeof controls;

export const controls = {
  DIAMETER: {
    type: "range",
    min: 0,
    max: 100,
    step: 1,
    label: "Diameter",
  },
  TRACE: {
    type: "range",
    min: 1,
    max: 100,
    step: 1,
    label: "Trace",
  },
  CIRCLE_COUNT: {
    type: "range",
    min: 1,
    max: 8,
    step: 1,
    label: "Circle count",
  },
  BASE_RADIUS: {
    type: "range",
    min: 50,
    max: 500,
    step: 1,
    label: "Base radius",
  },
  PARTICLE_VELOCITY: {
    type: "range",
    min: 1,
    max: 40,
    step: 1,
    label: "Particle velocity",
  },
  FREQUENCY: {
    type: "range",
    min: 1,
    max: 12,
    step: 1,
    label: "Emission frequency",
  },
  PARTICLE_LIFETIME: {
    type: "range",
    min: 10,
    max: 500,
    step: 1,
    label: "Particle lifetime",
  },
} as const satisfies IControls;
