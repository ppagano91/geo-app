export type GeoPosition = {
  lon: number
  lat: number
  height: number
}

export type Rotation = {
  heading: number
  pitch: number
  roll: number
}

export type Model3D = {
  id: string
  name: string
  uri: string
  position: GeoPosition
  rotation: Rotation
  scale: number
}

export type DrawnPoint = {
  id: string
  name: string
  position: GeoPosition
}

export type DrawnLine = {
  id: string
  name: string
  positions: GeoPosition[]
  width: number
}

export type DrawnVolume = {
  id: string
  name: string
  positions: GeoPosition[]
  height: number
}

export type DrawMode = 'none' | 'point' | 'line' | 'volume'

export type SceneObjectType = 'model' | 'point' | 'line' | 'volume'

export type ProjectState = {
  version: number
  models: Model3D[]
  points: DrawnPoint[]
  lines: DrawnLine[]
  volumes: DrawnVolume[]
}
