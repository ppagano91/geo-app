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
  positionsDegrees: PositionDegrees[];
  style?: {
    clampToGround?: boolean;
    extrudedHeight?: number;
  };
};

export type ProjectState = {
  geometries: GeometryBase[];
  selectedId: string | null;
};

export type DrawMode = "none" | "point" | "line" | "polygon";
