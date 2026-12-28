import type {
  IControls,
  IParams,
  IPreset,
  ParamName,
  SketchMode,
} from "@/models";
import type { Event } from "@/utils/Event";

export type ExportRequestEvent = {
  type: "export";
  exportFileName: string;
  exportFileWidth: number;
  exportFileHeight: number;
};

export type ApplyPresetEvent<Controls extends IControls> = {
  type: "applyPreset";
  preset: IPreset<Controls>;
  updateUrl: boolean;
  shouldInterruptScenario: boolean;
};

export type ParamChangeEvent<Controls extends IControls> = {
  type: "paramChange";
  paramName: ParamName<Controls>;
  paramValue: IParams<Controls>[string];
};

export type ParamsChangeEvent<Controls extends IControls> = {
  type: "paramsChange";
  params: IParams<Controls>;
};

export type ModeChangeEvent = {
  type: "modeChange";
  mode: SketchMode;
};

export type TimeDeltaChangeEvent = {
  type: "timeDeltaChange";
  timeDelta: number;
  explicit: boolean;
};

export type TimeTravelEvent = {
  type: "timeTravel";
  timeShift: number;
};

export type CanvasSizeChangeEvent = Event<{
  type: "canvasSizeChange"; // just for consistency with other events
  canvasWidth: number;
  canvasHeight: number;
}>;

export type PlayPauseEvent = {
  type: "playPause";
  paused: boolean;
};

export type PlayWithTimeDeltaEvent = {
  type: "playWithTimeDelta";
  timeDelta: number;
};

export type SketchEvent<Controls extends IControls = IControls> =
  | ExportRequestEvent
  | ApplyPresetEvent<Controls>
  | ParamChangeEvent<Controls>
  | ParamsChangeEvent<Controls>
  | ModeChangeEvent
  | TimeDeltaChangeEvent
  | TimeTravelEvent
  | PlayPauseEvent
  | PlayWithTimeDeltaEvent;
