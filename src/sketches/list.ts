import type { ISketch } from "../models";
import { sketch as spiralSketch } from "./spiral";
import { sketch as pillarsSketch } from "./pillars";
import { sketch as curveSketch } from "./curve";
import { sketch as arcsSketch } from "./arcs";
import { sketch as circlesSketch } from "./circles";
import { sketch as cubesSketch } from "./cubes";
import { sketch as tilesSketch } from "./tiles";
import { sketch as wormsSketch } from "./worms";
import { ENV } from "@/env";
// import { wormSketch } from "./_sandboxes/worm";
// import { sketch as citySketch } from "./city";
// import { zigzagsSketch } from "./zigzags";
// import { sketch as lightsSketch } from "./_sandboxes/lights";
// import { interpolationSketch } from "./_sandboxes/interpolation";
// import { sketch as funcsSketch } from "./_sandboxes/funcs";
// import { sketch as bodiesSketch } from "./_sandboxes/bodies";
import { sketch as particlesSketch } from "./particles";

const all: ISketch<any>[] = [
  spiralSketch,
  arcsSketch,
  tilesSketch,
  wormsSketch,
  pillarsSketch,
  circlesSketch,
  cubesSketch,
  curveSketch,
  particlesSketch,
  // wormSketch,
  // zigzagsSketch,
  // lightsSketch,
  // interpolationSketch,
  // citySketch,
  // funcsSketch,
  // bodiesSketch,
];

let sketchList = all
  .filter((x) => (ENV.isProd ? x.type === "released" : x.type !== "hidden"))
  .sort((a, b) =>
    a.type === "only"
      ? -2
      : a.type === "draft" && b.type === "released"
        ? -1
        : a.type === b.type
          ? 0
          : 1,
  );

sketchList =
  sketchList[0]?.type === "only"
    ? sketchList.filter((x) => x.type === "only")
    : sketchList;

export { sketchList };
