import type { PositionDegrees } from "./geometry";

export type Rotation = {
  heading: number
  pitch: number
  roll: number
}

export type Model3D = {
  id: string
  name: string
  uri: string
  visible: boolean
  position: PositionDegrees
  rotation: Rotation
  scale: number
}
