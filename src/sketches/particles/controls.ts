import type { IControls } from "@/models";

export type Controls = typeof controls;

export const controls = {
  DIAMETER: {
    type: "range",
    min: 1,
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
} as const satisfies IControls;
