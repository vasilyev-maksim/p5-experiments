import type { IPreset } from "@/models";
import type { Controls } from "./controls";

export const presets: IPreset<Controls>[] = [
  {
    params: {
      DIAMETER: 10,
      TRACE: 100,
    },
    timeDelta: 1,
    name: "0",
  },
];
