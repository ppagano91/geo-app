import { create } from "zustand";
import {
  type DrawMode,
  type DrawnLine,
  type DrawnPoint,
  type DrawnVolume,
  type Model3D,
  type ProjectState,
  type SceneObjectType,
} from "../types/project";
import { createId } from "../utils/id";

type SelectedObject = {
  id: string;
  type: SceneObjectType;
} | null;

type ProjectStore = {
  viewerReady: boolean;
  models: Model3D[];
  points: DrawnPoint[];
  lines: DrawnLine[];
  volumes: DrawnVolume[];
  selected: SelectedObject;
  drawMode: DrawMode;
  volumeHeight: number;
  setViewerReady: (ready: boolean) => void;
  setDrawMode: (mode: DrawMode) => void;
  setVolumeHeight: (height: number) => void;
  selectObject: (selected: SelectedObject) => void;
  addModel: (model: Model3D) => void;
  updateModel: (id: string, updates: Partial<Model3D>) => void;
  removeModel: (id: string) => void;
  addPoint: (position: DrawnPoint["position"]) => void;
  updatePoint: (id: string, updates: Partial<DrawnPoint>) => void;
  removePoint: (id: string) => void;
  addLine: (positions: DrawnLine["positions"]) => void;
  updateLine: (id: string, updates: Partial<DrawnLine>) => void;
  removeLine: (id: string) => void;
  addVolume: (positions: DrawnVolume["positions"], height: number) => void;
  updateVolume: (id: string, updates: Partial<DrawnVolume>) => void;
  removeVolume: (id: string) => void;
  getProjectState: () => ProjectState;
  replaceProject: (project: ProjectState) => void;
  clearSelectionIfMissing: () => void;
};

const DEFAULT_VOLUME_HEIGHT = 20;

export const useProjectStore = create<ProjectStore>((set, get) => ({
  viewerReady: false,
  models: [],
  points: [],
  lines: [],
  volumes: [],
  selected: null,
  drawMode: "none",
  volumeHeight: DEFAULT_VOLUME_HEIGHT,
  setViewerReady: (ready) => set({ viewerReady: ready }),
  setDrawMode: (mode) => set({ drawMode: mode }),
  setVolumeHeight: (height) =>
    set({
      volumeHeight: Number.isFinite(height) ? height : DEFAULT_VOLUME_HEIGHT,
    }),
  selectObject: (selected) => set({ selected }),
  addModel: (model) => set((state) => ({ models: [...state.models, model] })),
  updateModel: (id, updates) =>
    set((state) => ({
      models: state.models.map((model) =>
        model.id === id ? { ...model, ...updates } : model,
      ),
    })),
  removeModel: (id) =>
    set((state) => ({
      models: state.models.filter((model) => model.id !== id),
      selected:
        state.selected?.id === id && state.selected?.type === "model"
          ? null
          : state.selected,
    })),
  addPoint: (position) =>
    set((state) => ({
      points: [
        ...state.points,
        {
          id: createId("point"),
          name: `Point ${state.points.length + 1}`,
          position,
        },
      ],
    })),
  updatePoint: (id, updates) =>
    set((state) => ({
      points: state.points.map((point) =>
        point.id === id ? { ...point, ...updates } : point,
      ),
    })),
  removePoint: (id) =>
    set((state) => ({
      points: state.points.filter((point) => point.id !== id),
      selected:
        state.selected?.id === id && state.selected?.type === "point"
          ? null
          : state.selected,
    })),
  addLine: (positions) =>
    set((state) => ({
      lines: [
        ...state.lines,
        {
          id: createId("line"),
          name: `Line ${state.lines.length + 1}`,
          positions,
          width: 3,
        },
      ],
    })),
  updateLine: (id, updates) =>
    set((state) => ({
      lines: state.lines.map((line) =>
        line.id === id ? { ...line, ...updates } : line,
      ),
    })),
  removeLine: (id) =>
    set((state) => ({
      lines: state.lines.filter((line) => line.id !== id),
      selected:
        state.selected?.id === id && state.selected?.type === "line"
          ? null
          : state.selected,
    })),
  addVolume: (positions, height) =>
    set((state) => ({
      volumes: [
        ...state.volumes,
        {
          id: createId("volume"),
          name: `Volume ${state.volumes.length + 1}`,
          positions,
          height,
        },
      ],
    })),
  updateVolume: (id, updates) =>
    set((state) => ({
      volumes: state.volumes.map((volume) =>
        volume.id === id ? { ...volume, ...updates } : volume,
      ),
    })),
  removeVolume: (id) =>
    set((state) => ({
      volumes: state.volumes.filter((volume) => volume.id !== id),
      selected:
        state.selected?.id === id && state.selected?.type === "volume"
          ? null
          : state.selected,
    })),
  getProjectState: () => ({
    version: 1,
    models: get().models,
    points: get().points,
    lines: get().lines,
    volumes: get().volumes,
  }),
  replaceProject: (project) =>
    set({
      models: project.models ?? [],
      points: project.points ?? [],
      lines: project.lines ?? [],
      volumes: project.volumes ?? [],
      selected: null,
      drawMode: "none",
    }),
  clearSelectionIfMissing: () =>
    set((state) => {
      const selected = state.selected;
      if (!selected) return state;
      const exists =
        (selected.type === "model" &&
          state.models.some((item) => item.id === selected.id)) ||
        (selected.type === "point" &&
          state.points.some((item) => item.id === selected.id)) ||
        (selected.type === "line" &&
          state.lines.some((item) => item.id === selected.id)) ||
        (selected.type === "volume" &&
          state.volumes.some((item) => item.id === selected.id));
      return exists ? state : { ...state, selected: null };
    }),
}));
