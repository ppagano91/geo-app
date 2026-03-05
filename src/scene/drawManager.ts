import * as Cesium from "cesium";
import {
  type DrawMode,
  type DrawnLine,
  type DrawnPoint,
  type DrawnVolume,
  type GeoPosition,
  type SceneObjectType,
} from "../types/project";
import { cartesianToGeo, geoToCartesian } from "../utils/geo";

const pointEntities = new Map<string, Cesium.Entity>();
const lineEntities = new Map<string, Cesium.Entity>();
const volumeEntities = new Map<string, Cesium.Entity>();

type SelectedInfo = {
  id: string;
  type: SceneObjectType;
} | null;

type DrawCallbacks = {
  onPoint: (position: GeoPosition) => void;
  onLine: (positions: GeoPosition[]) => void;
  onVolume: (positions: GeoPosition[], height: number) => void;
  onFinish: () => void;
};

let handler: Cesium.ScreenSpaceEventHandler | null = null;
let activeMode: DrawMode = "none";
let activeVolumeHeight = 20;
let fixedPositions: Cesium.Cartesian3[] = [];
let floatingPosition: Cesium.Cartesian3 | null = null;
let previewEntity: Cesium.Entity | null = null;
let callbacks: DrawCallbacks | null = null;

function toPreviewPositions(): Cesium.Cartesian3[] {
  if (!floatingPosition) return fixedPositions;
  return [...fixedPositions, floatingPosition];
}

function resetDrawing() {
  fixedPositions = [];
  floatingPosition = null;
  if (previewEntity && previewEntity.entityCollection) {
    previewEntity.entityCollection.remove(previewEntity);
  }
  previewEntity = null;
}

function pickPosition(
  viewer: Cesium.Viewer,
  position: Cesium.Cartesian2 | undefined,
): Cesium.Cartesian3 | null {
  if (!position) return null;
  const scene = viewer.scene;
  const picked = scene.pickPosition(position);
  if (picked) return picked;
  const ellipsoidPosition = viewer.camera.pickEllipsoid(
    position,
    scene.globe.ellipsoid,
  );
  return ellipsoidPosition ?? null;
}

function buildPreviewEntity(viewer: Cesium.Viewer) {
  if (previewEntity) return;
  if (activeMode === "line") {
    previewEntity = viewer.entities.add({
      polyline: {
        positions: new Cesium.CallbackProperty(toPreviewPositions, false),
        width: 2,
        material: Cesium.Color.YELLOW,
      },
    });
  }
  if (activeMode === "volume") {
    previewEntity = viewer.entities.add({
      polygon: {
        hierarchy: new Cesium.CallbackProperty(
          () => new Cesium.PolygonHierarchy(toPreviewPositions()),
          false,
        ),
        material: Cesium.Color.YELLOW.withAlpha(0.4),
      },
    });
  }
}

export function setupDrawHandlers(
  viewer: Cesium.Viewer,
  drawCallbacks: DrawCallbacks,
) {
  callbacks = drawCallbacks;
  if (handler) return;
  handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);

  handler.setInputAction(
    (movement: Cesium.ScreenSpaceEventHandler.PositionedEvent) => {
      if (activeMode === "none") return;
      const position = pickPosition(viewer, movement.position);
      if (!position) return;

      if (activeMode === "point") {
        callbacks?.onPoint(cartesianToGeo(position));
        callbacks?.onFinish();
        return;
      }

      buildPreviewEntity(viewer);
      fixedPositions = [...fixedPositions, position];
      floatingPosition = position;
    },
    Cesium.ScreenSpaceEventType.LEFT_CLICK,
  );

  handler.setInputAction(
    (movement: Cesium.ScreenSpaceEventHandler.MotionEvent) => {
      if (activeMode === "none") return;
      if (!fixedPositions.length) return;
      const position = pickPosition(viewer, movement.endPosition);
      if (!position) return;
      floatingPosition = position;
    },
    Cesium.ScreenSpaceEventType.MOUSE_MOVE,
  );

  handler.setInputAction(() => {
    if (activeMode === "line") {
      if (fixedPositions.length >= 2) {
        callbacks?.onLine(fixedPositions.map(cartesianToGeo));
      }
      resetDrawing();
      callbacks?.onFinish();
    }
    if (activeMode === "volume") {
      if (fixedPositions.length >= 3) {
        callbacks?.onVolume(
          fixedPositions.map(cartesianToGeo),
          activeVolumeHeight,
        );
      }
      resetDrawing();
      callbacks?.onFinish();
    }
  }, Cesium.ScreenSpaceEventType.LEFT_DOUBLE_CLICK);
}

export function setActiveDrawMode(mode: DrawMode, volumeHeight = 20) {
  activeMode = mode;
  activeVolumeHeight = volumeHeight;
  resetDrawing();
}

export function destroyDrawHandlers() {
  if (handler) {
    handler.destroy();
    handler = null;
  }
  callbacks = null;
  resetDrawing();
}

export function syncDrawnEntities(
  viewer: Cesium.Viewer,
  points: DrawnPoint[],
  lines: DrawnLine[],
  volumes: DrawnVolume[],
  selected: SelectedInfo,
) {
  const pointIds = new Set(points.map((item) => item.id));
  const lineIds = new Set(lines.map((item) => item.id));
  const volumeIds = new Set(volumes.map((item) => item.id));

  for (const point of points) {
    const existing = pointEntities.get(point.id);
    const position = geoToCartesian(point.position);
    const isSelected = selected?.id === point.id && selected.type === "point";
    if (!existing) {
      const entity = viewer.entities.add({
        id: point.id,
        name: point.name,
        position,
        point: {
          pixelSize: 10,
          color: isSelected ? Cesium.Color.YELLOW : Cesium.Color.CYAN,
          outlineColor: Cesium.Color.BLACK,
          outlineWidth: 1,
        },
      });
      pointEntities.set(point.id, entity);
    } else {
      existing.name = point.name;
      existing.position = position;
      if (existing.point) {
        existing.point.color = isSelected
          ? Cesium.Color.YELLOW
          : Cesium.Color.CYAN;
      }
    }
  }

  for (const line of lines) {
    const existing = lineEntities.get(line.id);
    const isSelected = selected?.id === line.id && selected.type === "line";
    const positions = line.positions.map(geoToCartesian);
    if (!existing) {
      const entity = viewer.entities.add({
        id: line.id,
        name: line.name,
        polyline: {
          positions,
          width: line.width,
          material: isSelected ? Cesium.Color.YELLOW : Cesium.Color.ORANGE,
        },
      });
      lineEntities.set(line.id, entity);
    } else {
      existing.name = line.name;
      if (existing.polyline) {
        existing.polyline.positions = positions;
        existing.polyline.width = line.width;
        existing.polyline.material = isSelected
          ? Cesium.Color.YELLOW
          : Cesium.Color.ORANGE;
      }
    }
  }

  for (const volume of volumes) {
    const existing = volumeEntities.get(volume.id);
    const isSelected = selected?.id === volume.id && selected.type === "volume";
    const positions = volume.positions.map(geoToCartesian);
    const baseHeight = volume.positions.length
      ? Math.min(...volume.positions.map((pos) => pos.height))
      : 0;
    if (!existing) {
      const entity = viewer.entities.add({
        id: volume.id,
        name: volume.name,
        polygon: {
          hierarchy: new Cesium.PolygonHierarchy(positions),
          height: baseHeight,
          extrudedHeight: baseHeight + volume.height,
          material: (isSelected
            ? Cesium.Color.YELLOW
            : Cesium.Color.DODGERBLUE
          ).withAlpha(0.45),
          outline: true,
          outlineColor: Cesium.Color.BLACK,
        },
      });
      volumeEntities.set(volume.id, entity);
    } else if (existing.polygon) {
      existing.name = volume.name;
      existing.polygon.hierarchy = new Cesium.PolygonHierarchy(positions);
      existing.polygon.height = baseHeight;
      existing.polygon.extrudedHeight = baseHeight + volume.height;
      existing.polygon.material = (
        isSelected ? Cesium.Color.YELLOW : Cesium.Color.DODGERBLUE
      ).withAlpha(0.45);
    }
  }

  for (const [id, entity] of pointEntities) {
    if (!pointIds.has(id)) {
      viewer.entities.remove(entity);
      pointEntities.delete(id);
    }
  }

  for (const [id, entity] of lineEntities) {
    if (!lineIds.has(id)) {
      viewer.entities.remove(entity);
      lineEntities.delete(id);
    }
  }

  for (const [id, entity] of volumeEntities) {
    if (!volumeIds.has(id)) {
      viewer.entities.remove(entity);
      volumeEntities.delete(id);
    }
  }
}
