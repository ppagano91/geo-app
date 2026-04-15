import { create } from "zustand";

import type {
  DrawMode,
  GeometryBase,
  GeometryKind,
  ProjectState,
} from "../types/geometry";
import type { Layer, LayerType } from "../types/layers";
import type { Model3D } from "../types/project";
import { createId } from "../utils/id";

type ProjectStore = {
  viewerReady: boolean;
  models: Model3D[];
  geometries: GeometryBase[];
  layers: Layer[];
  activeLayerId: string | null;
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
  updateLayer: (id: string, updates: Partial<Layer>) => void;
  moveLayer: (id: string, direction: "up" | "down") => void;
  addLayer: (type: LayerType, name?: string) => void;
  setActiveLayerId: (id: string | null) => void;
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
  layers: [
    {
      id: "layer-draw",
      name: "Geometrias",
      type: "draw",
      visible: true,
      opacity: 1,
      color: "#ff9900",
      lineWidth: 3,
      zIndex: 0,
    },
    {
      id: "layer-models",
      name: "Modelos 3D",
      type: "models",
      visible: true,
      opacity: 1,
      color: "#ffffff",
      lineWidth: 2,
      zIndex: 1,
    },
  ],
  activeLayerId: "layer-draw",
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
  addModel: (model) =>
    set((state) => ({
      models: [...state.models, { ...model, visible: model.visible ?? true }],
    })),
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
      const layerId =
        state.activeLayerId ||
        state.layers.find((layer) => layer.type === "draw")?.id ||
        "layer-draw";
      const nextIndex =
        state.geometries.filter((item) => item.kind === kind).length + 1;
      const name = `${kind[0].toUpperCase()}${kind.slice(1)} ${nextIndex}`;
      const geometry: GeometryBase = {
        id: createId(kind),
        kind,
        name,
        createdAt: Date.now(),
        layerId,
        visible: true,
        positionsDegrees,
        style,
      };
      return { geometries: [...state.geometries, geometry] };
    }),
  addLayer: (type, name) =>
    set((state) => {
      const nextIndex =
        state.layers.filter((layer) => layer.type === type).length + 1;
      const layer: Layer = {
        id: createId("layer"),
        name: name ?? `${type[0].toUpperCase()}${type.slice(1)} ${nextIndex}`,
        type,
        visible: true,
        opacity: 1,
        color: "#ff9900",
        lineWidth: 3,
        zIndex: state.layers.length,
      };
      return { layers: [...state.layers, layer] };
    }),
  updateLayer: (id, updates) =>
    set((state) => ({
      layers: state.layers.map((layer) =>
        layer.id === id ? { ...layer, ...updates } : layer,
      ),
    })),
  moveLayer: (id, direction) =>
    set((state) => {
      const index = state.layers.findIndex((layer) => layer.id === id);
      if (index < 0) return state;
      const nextIndex = direction === "up" ? index - 1 : index + 1;
      if (nextIndex < 0 || nextIndex >= state.layers.length) return state;
      const nextLayers = [...state.layers];
      const [moved] = nextLayers.splice(index, 1);
      nextLayers.splice(nextIndex, 0, moved);
      return {
        layers: nextLayers.map((layer, idx) => ({
          ...layer,
          zIndex: idx,
        })),
      };
    }),
  setActiveLayerId: (id) => set({ activeLayerId: id }),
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
    models: get().models,
    selectedId: get().selectedId,
    layers: get().layers,
    activeLayerId: get().activeLayerId,
  }),
  replaceProject: (project) =>
    set(() => {
      const rawGeometries = project.geometries ?? [];
      const fallbackLayers: Layer[] = [
        {
          id: "layer-draw",
          name: "Geometrias",
          type: "draw",
          visible: true,
          opacity: 1,
          color: "#ff9900",
          lineWidth: 3,
          zIndex: 0,
        },
        {
          id: "layer-models",
          name: "Modelos 3D",
          type: "models",
          visible: true,
          opacity: 1,
          color: "#ffffff",
          lineWidth: 2,
          zIndex: 1,
        },
      ];
      const layers: Layer[] =
        project.layers && project.layers.length
          ? project.layers
          : fallbackLayers;
      const geometries = rawGeometries.map((geometry) => ({
        ...geometry,
        layerId:
          geometry.layerId ??
          layers.find((layer) => layer.type === "draw")?.id ??
          "layer-draw",
        visible: geometry.visible ?? true,
      }));
      const models = (project.models ?? []).map((model) => ({
        ...model,
        visible: model.visible ?? true,
      }));
      const geometryIds = new Set(geometries.map((item) => item.id));
      const modelIds = new Set(models.map((item) => item.id));
      const selectedId =
        project.selectedId &&
        (geometryIds.has(project.selectedId) || modelIds.has(project.selectedId))
          ? project.selectedId
          : null;
      const activeLayerId =
        project.activeLayerId &&
        layers.some((layer) => layer.id === project.activeLayerId)
          ? project.activeLayerId
          : layers.find((layer) => layer.type === "draw")?.id ?? null;
      return {
        geometries,
        models,
        selectedId,
        layers,
        activeLayerId,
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
