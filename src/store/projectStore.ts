import { create } from "zustand";

import type {
  DrawMode,
  GeometryBase,
  GeometryKind,
  ProjectState,
} from "../types/geometry";
import type { Model3D } from "../types/project";
import { createId } from "../utils/id";

type ProjectStore = {
  viewerReady: boolean;
  models: Model3D[];
  geometries: GeometryBase[];
  selectedId: string | null;
  drawMode: DrawMode;
  polygonExtrudedHeight: number | null;
  setViewerReady: (ready: boolean) => void;
  setDrawMode: (mode: DrawMode) => void;
  setPolygonExtrudedHeight: (height: number | null) => void;
  selectId: (id: string | null) => void;
  addModel: (model: Model3D) => void;
  updateModel: (id: string, updates: Partial<Model3D>) => void;
  removeModel: (id: string) => void;
  addGeometry: (
    kind: GeometryKind,
    positionsDegrees: GeometryBase["positionsDegrees"],
    style?: GeometryBase["style"],
  ) => void;
  updateGeometry: (id: string, updates: Partial<GeometryBase>) => void;
  deleteGeometry: (id: string) => void;
  clearGeometries: () => void;
  getProjectState: () => ProjectState;
  replaceProject: (project: ProjectState) => void;
  clearSelectionIfMissing: () => void;
};

export const useProjectStore = create<ProjectStore>((set, get) => ({
  viewerReady: false,
  models: [],
  geometries: [],
  selectedId: null,
  drawMode: "none",
  polygonExtrudedHeight: null,
  setViewerReady: (ready) => set({ viewerReady: ready }),
  setDrawMode: (mode) => set({ drawMode: mode }),
  setPolygonExtrudedHeight: (height) =>
    set({
      polygonExtrudedHeight: Number.isFinite(height) ? height : null,
    }),
  selectId: (id) => set({ selectedId: id }),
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
      selectedId: state.selectedId === id ? null : state.selectedId,
    })),
  addGeometry: (kind, positionsDegrees, style) =>
    set((state) => {
      const nextIndex =
        state.geometries.filter((item) => item.kind === kind).length + 1;
      const name = `${kind[0].toUpperCase()}${kind.slice(1)} ${nextIndex}`;
      const geometry: GeometryBase = {
        id: createId(kind),
        kind,
        name,
        createdAt: Date.now(),
        positionsDegrees,
        style,
      };
      return { geometries: [...state.geometries, geometry] };
    }),
  updateGeometry: (id, updates) =>
    set((state) => ({
      geometries: state.geometries.map((geometry) =>
        geometry.id === id ? { ...geometry, ...updates } : geometry,
      ),
    })),
  deleteGeometry: (id) =>
    set((state) => ({
      geometries: state.geometries.filter((geometry) => geometry.id !== id),
      selectedId: state.selectedId === id ? null : state.selectedId,
    })),
  clearGeometries: () => set({ geometries: [], selectedId: null }),
  getProjectState: () => ({
    geometries: get().geometries,
    selectedId: get().selectedId,
  }),
  replaceProject: (project) =>
    set(() => {
      const geometries = project.geometries ?? [];
      const geometryIds = new Set(geometries.map((item) => item.id));
      const selectedId =
        project.selectedId && geometryIds.has(project.selectedId)
          ? project.selectedId
          : null;
      return {
        geometries,
        selectedId,
        drawMode: "none",
      };
    }),
  clearSelectionIfMissing: () =>
    set((state) => {
      const selectedId = state.selectedId;
      if (!selectedId) return state;
      const exists =
        state.models.some((item) => item.id === selectedId) ||
        state.geometries.some((item) => item.id === selectedId);
      return exists ? state : { ...state, selectedId: null };
    }),
}));
