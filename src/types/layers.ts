export type LayerType = "draw" | "models" | "external";

export type LayerStyle = {
  color: string;
  opacity: number;
  lineWidth: number;
};

export type LayerPolygonStyle = {
  extrusionEnabled: boolean;
  extrudedHeight: number;
};

export type Layer = {
  id: string;
  name: string;
  type: LayerType;
  visible: boolean;
  zIndex: number;
  style: LayerStyle;
  polygonStyle: LayerPolygonStyle;
};

export type LayerUpdates = Partial<Omit<Layer, "style" | "polygonStyle">> & {
  style?: Partial<LayerStyle>;
  polygonStyle?: Partial<LayerPolygonStyle>;
};
