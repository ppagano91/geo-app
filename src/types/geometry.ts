import type { Layer } from "./layers";
import type { Model3D } from "./project";

export type GeometryKind = "point" | "line" | "polygon";

export type PositionDegrees = {
  lon: number;
  lat: number;
  height: number;
};

export type GeometryBase = {
  id: string;
  kind: GeometryKind;
  name?: string;
  createdAt: number;
  layerId: string;
  visible: boolean;
  positionsDegrees: PositionDegrees[];
  style?: {
    clampToGround?: boolean;
    extrudedHeight?: number;
  };
  styleOverride?: {
    color?: string;
    opacity?: number;
    lineWidth?: number;
    pointSize?: number;
  };
};

export type ProjectState = {
  geometries: GeometryBase[];
  models: Model3D[];
  selectedId: string | null;
  layers: Layer[];
  activeLayerId: string | null;
};

export type DrawMode = "none" | "point" | "line" | "polygon";
