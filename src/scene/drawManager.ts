import * as Cesium from "cesium";

import type { DrawMode, GeometryKind, PositionDegrees } from "../types/geometry";

type DrawCallbacks = {
  onGeometry: (
    kind: GeometryKind,
    positionsDegrees: PositionDegrees[],
    style?: { extrudedHeight?: number },
  ) => void;
  onFinish: () => void;
};

let handler: Cesium.ScreenSpaceEventHandler | null = null;
let activeMode: DrawMode = "none";
let activeExtrudedHeight: number | null = null;
let fixedPositions: PositionDegrees[] = [];
let floatingPosition: PositionDegrees | null = null;
let previewLine: Cesium.Entity | null = null;
let previewPolygon: Cesium.Entity | null = null;
let callbacks: DrawCallbacks | null = null;

function toPreviewPositions(): PositionDegrees[] {
  if (!floatingPosition) return fixedPositions;
  return [...fixedPositions, floatingPosition];
}

function toPreviewCartesian(): Cesium.Cartesian3[] {
  return toPreviewPositions().map((pos) =>
    Cesium.Cartesian3.fromDegrees(pos.lon, pos.lat, pos.height),
  );
}

function resetDrawing() {
  fixedPositions = [];
  floatingPosition = null;
  if (previewLine?.entityCollection) {
    previewLine.entityCollection.remove(previewLine);
  }
  if (previewPolygon?.entityCollection) {
    previewPolygon.entityCollection.remove(previewPolygon);
  }
  previewLine = null;
  previewPolygon = null;
}

export function pickWorldPosition(
  viewer: Cesium.Viewer,
  screenPosition: Cesium.Cartesian2 | undefined,
): PositionDegrees | null {
  if (!screenPosition) return null;
  const scene = viewer.scene;
  let cartesian: Cesium.Cartesian3 | undefined;

  if (scene.pickPositionSupported) {
    cartesian = scene.pickPosition(screenPosition);
  }

  if (!cartesian) {
    const ray = viewer.camera.getPickRay(screenPosition);
    if (ray) {
      cartesian = scene.globe.pick(ray, scene) ?? undefined;
    }
  }

  if (!cartesian) {
    cartesian =
      viewer.camera.pickEllipsoid(screenPosition, scene.globe.ellipsoid) ??
      undefined;
  }

  if (!cartesian) return null;
  const cartographic = Cesium.Cartographic.fromCartesian(cartesian);
  return {
    lon: Cesium.Math.toDegrees(cartographic.longitude),
    lat: Cesium.Math.toDegrees(cartographic.latitude),
    height: cartographic.height,
  };
}

function buildPreviewEntities(viewer: Cesium.Viewer) {
  if (activeMode === "line" && !previewLine) {
    previewLine = viewer.entities.add({
      polyline: {
        positions: new Cesium.CallbackProperty(toPreviewCartesian, false),
        width: 2,
        material: Cesium.Color.YELLOW,
      },
    });
  }

  if (activeMode === "polygon" && !previewPolygon) {
    previewPolygon = viewer.entities.add({
      polygon: {
        hierarchy: new Cesium.CallbackProperty(
          () => new Cesium.PolygonHierarchy(toPreviewCartesian()),
          false,
        ),
        material: Cesium.Color.YELLOW.withAlpha(0.35),
        outline: true,
        outlineColor: Cesium.Color.YELLOW,
      },
    });
  }

  if (activeMode === "polygon" && !previewLine) {
    previewLine = viewer.entities.add({
      polyline: {
        positions: new Cesium.CallbackProperty(toPreviewCartesian, false),
        width: 2,
        material: Cesium.Color.YELLOW,
      },
    });
  }
}

function completeDrawing() {
  if (activeMode === "line") {
    if (fixedPositions.length >= 2) {
      callbacks?.onGeometry("line", fixedPositions);
    }
    resetDrawing();
    callbacks?.onFinish();
  }

  if (activeMode === "polygon") {
    if (fixedPositions.length >= 3) {
      callbacks?.onGeometry(
        "polygon",
        fixedPositions,
        activeExtrudedHeight !== null
          ? { extrudedHeight: activeExtrudedHeight }
          : undefined,
      );
    }
    resetDrawing();
    callbacks?.onFinish();
  }
}

export function setupDrawHandlers(
  viewer: Cesium.Viewer,
  mode: DrawMode,
  drawCallbacks: DrawCallbacks,
  extrudedHeight: number | null,
) {
  destroyDrawHandlers();
  callbacks = drawCallbacks;
  activeMode = mode;
  activeExtrudedHeight = extrudedHeight;
  if (activeMode === "none") return;

  handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);

  handler.setInputAction(
    (movement: Cesium.ScreenSpaceEventHandler.PositionedEvent) => {
      if (activeMode === "none") return;
      const position = pickWorldPosition(viewer, movement.position);
      if (!position) return;

      if (activeMode === "point") {
        callbacks?.onGeometry("point", [position]);
        callbacks?.onFinish();
        return;
      }

      buildPreviewEntities(viewer);
      fixedPositions = [...fixedPositions, position];
      floatingPosition = position;
    },
    Cesium.ScreenSpaceEventType.LEFT_CLICK,
  );

  handler.setInputAction(
    (movement: Cesium.ScreenSpaceEventHandler.MotionEvent) => {
      if (activeMode === "none") return;
      if (!fixedPositions.length) return;
      const position = pickWorldPosition(viewer, movement.endPosition);
      if (!position) return;
      floatingPosition = position;
    },
    Cesium.ScreenSpaceEventType.MOUSE_MOVE,
  );

  handler.setInputAction(
    () => {
      completeDrawing();
    },
    Cesium.ScreenSpaceEventType.LEFT_DOUBLE_CLICK,
  );
}

export function finishDrawing() {
  completeDrawing();
}

export function destroyDrawHandlers() {
  if (handler) {
    handler.destroy();
    handler = null;
  }
  callbacks = null;
  activeMode = "none";
  activeExtrudedHeight = null;
  resetDrawing();
}
