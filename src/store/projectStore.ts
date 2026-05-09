import { create } from "zustand";

import type {
  DrawMode,
  GeometryBase,
  GeometryKind,
  ProjectState,
} from "../types/geometry";
import type {
  Layer,
  LayerPolygonStyle,
  LayerStyle,
  LayerType,
  LayerUpdates,
} from "../types/layers";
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
  updateLayer: (id: string, updates: LayerUpdates) => void;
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

function createLayerStyle(type: LayerType): LayerStyle {
  if (type === "models") {
    return {
      color: "#ffffff",
      opacity: 1,
      lineWidth: 2,
    };
  }

  return {
    color: "#ff9900",
    opacity: 1,
    lineWidth: 3,
  };
}

function cloneLayerStyle(style?: Partial<LayerStyle>, type: LayerType = "draw"): LayerStyle {
  const base = createLayerStyle(type);
  return {
    color: style?.color ?? base.color,
    opacity: style?.opacity ?? base.opacity,
    lineWidth: style?.lineWidth ?? base.lineWidth,
  };
}

function createPolygonStyle(): LayerPolygonStyle {
  return {
    extrusionEnabled: false,
    extrudedHeight: 60,
  };
}

function clonePolygonStyle(style?: Partial<LayerPolygonStyle>): LayerPolygonStyle {
  const base = createPolygonStyle();
  return {
    extrusionEnabled: style?.extrusionEnabled ?? base.extrusionEnabled,
    extrudedHeight: style?.extrudedHeight ?? base.extrudedHeight,
  };
}

function createLayerDefinition(
  type: LayerType,
  zIndex: number,
  overrides?: Partial<Layer>,
): Layer {
  return {
    id: overrides?.id ?? createId("layer"),
    name: overrides?.name ?? `${type[0].toUpperCase()}${type.slice(1)} ${zIndex + 1}`,
    type: overrides?.type ?? type,
    visible: overrides?.visible ?? true,
    zIndex,
    style: cloneLayerStyle(overrides?.style, overrides?.type ?? type),
    polygonStyle: clonePolygonStyle(overrides?.polygonStyle),
  };
}

function normalizeLayer(rawLayer: Partial<Layer> & {
  id: string;
  type: LayerType;
  name: string;
  zIndex?: number;
}): Layer {
  const styleSource = rawLayer.style ?? {
    color: (rawLayer as Layer & { color?: string }).color,
    opacity: (rawLayer as Layer & { opacity?: number }).opacity,
    lineWidth: (rawLayer as Layer & { lineWidth?: number }).lineWidth,
  };

  return {
    id: rawLayer.id,
    name: rawLayer.name,
    type: rawLayer.type,
    visible: rawLayer.visible ?? true,
    zIndex: rawLayer.zIndex ?? 0,
    style: cloneLayerStyle(styleSource, rawLayer.type),
    polygonStyle: clonePolygonStyle(rawLayer.polygonStyle),
  };
}

export const useProjectStore = create<ProjectStore>((set, get) => ({
  viewerReady: false,
  models: [],
  geometries: [],
  layers: [
    createLayerDefinition("draw", 0, {
      id: "layer-draw",
      name: "Geometrias",
    }),
    createLayerDefinition("models", 1, {
      id: "layer-models",
      name: "Modelos 3D",
    }),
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
        style: style ? { ...style } : undefined,
      };
      return { geometries: [...state.geometries, geometry] };
    }),
  addLayer: (type, name) =>
    set((state) => {
      const nextIndex =
        state.layers.filter((layer) => layer.type === type).length + 1;
      const layer = createLayerDefinition(type, state.layers.length, {
        name: name ?? `${type[0].toUpperCase()}${type.slice(1)} ${nextIndex}`,
      });
      return { layers: [...state.layers, layer] };
    }),
  updateLayer: (id, updates) =>
    set((state) => ({
      layers: state.layers.map((layer) =>
        layer.id === id
          ? {
              ...layer,
              ...updates,
              style: updates.style
                ? { ...layer.style, ...updates.style }
                : { ...layer.style },
              polygonStyle: updates.polygonStyle
                ? { ...layer.polygonStyle, ...updates.polygonStyle }
                : { ...layer.polygonStyle },
            }
          : layer,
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
        geometry.id === id
          ? {
              ...geometry,
              ...updates,
              style: updates.style
                ? { ...geometry.style, ...updates.style }
                : geometry.style
                  ? { ...geometry.style }
                  : undefined,
              styleOverride: updates.styleOverride
                ? { ...geometry.styleOverride, ...updates.styleOverride }
                : geometry.styleOverride
                  ? { ...geometry.styleOverride }
                  : undefined,
            }
          : geometry,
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
        createLayerDefinition("draw", 0, {
          id: "layer-draw",
          name: "Geometrias",
        }),
        createLayerDefinition("models", 1, {
          id: "layer-models",
          name: "Modelos 3D",
        }),
      ];
      const layers: Layer[] =
        project.layers && project.layers.length
          ? project.layers.map((layer, index) =>
              normalizeLayer({
                ...layer,
                zIndex: layer.zIndex ?? index,
              }),
            )
          : fallbackLayers;
      const geometries = rawGeometries.map((geometry) => ({
        ...geometry,
        layerId:
          geometry.layerId ??
          layers.find((layer) => layer.type === "draw")?.id ??
          "layer-draw",
        visible: geometry.visible ?? true,
        style: geometry.style ? { ...geometry.style } : undefined,
        styleOverride: geometry.styleOverride
          ? { ...geometry.styleOverride }
          : undefined,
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
