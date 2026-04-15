import { create } from "zustand";

export type BasemapType = "bing-aerial" | "osm" | "esri-world" | "none";

type UiStore = {
  basemapType: BasemapType;
  snapEnabled: boolean;
  snapThresholdPx: number;
  snapScope: "layer" | "all";
  numericEnabled: boolean;
  numericDistance: number;
  numericHeading: number;
  numericHeight: number;
  setBasemapType: (type: BasemapType) => void;
  setSnapEnabled: (enabled: boolean) => void;
  setSnapThresholdPx: (value: number) => void;
  setSnapScope: (scope: "layer" | "all") => void;
  setNumericEnabled: (enabled: boolean) => void;
  setNumericDistance: (value: number) => void;
  setNumericHeading: (value: number) => void;
  setNumericHeight: (value: number) => void;
};

export const useUiStore = create<UiStore>((set) => ({
  basemapType: "osm",
  snapEnabled: true,
  snapThresholdPx: 12,
  snapScope: "all",
  numericEnabled: false,
  numericDistance: 10,
  numericHeading: 0,
  numericHeight: 0,
  setBasemapType: (type) => set({ basemapType: type }),
  setSnapEnabled: (enabled) => set({ snapEnabled: enabled }),
  setSnapThresholdPx: (value) =>
    set({ snapThresholdPx: Number.isFinite(value) ? value : 12 }),
  setSnapScope: (scope) => set({ snapScope: scope }),
  setNumericEnabled: (enabled) => set({ numericEnabled: enabled }),
  setNumericDistance: (value) =>
    set({ numericDistance: Number.isFinite(value) ? value : 0 }),
  setNumericHeading: (value) =>
    set({ numericHeading: Number.isFinite(value) ? value : 0 }),
  setNumericHeight: (value) =>
    set({ numericHeight: Number.isFinite(value) ? value : 0 }),
}));
