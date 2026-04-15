export type LayerType = "draw" | "models" | "external";

export type Layer = {
  id: string;
  name: string;
  type: LayerType;
  visible: boolean;
  opacity: number;
  color: string;
  lineWidth: number;
  zIndex: number;
};
