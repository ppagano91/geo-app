import * as Cesium from "cesium";

import type {
  DrawMode,
  GeometryBase,
  GeometryKind,
  PositionDegrees,
} from "../types/geometry";
import type { Layer } from "../types/layers";
import { computeOffsetPosition } from "./precisionTools";
import { getSnappedPosition } from "./snapManager";

type DrawCallbacks = {
  onGeometry: (
    kind: GeometryKind,
    positionsDegrees: PositionDegrees[],
    style?: { extrudedHeight?: number },
  ) => void;
  onFinish: () => void;
};

type DrawOptions = {
  snapEnabled?: boolean;
  snapThresholdPx?: number;
  snapScope?: "layer" | "all";
  geometries?: GeometryBase[];
  layers?: Layer[];
  activeLayerId?: string | null;
};

let handler: Cesium.ScreenSpaceEventHandler | null = null;
let activeMode: DrawMode = "none";
let activeExtrudedHeight: number | null = null;
let fixedPositions: PositionDegrees[] = [];
let floatingPosition: PositionDegrees | null = null;
let previewLine: Cesium.Entity | null = null;
let previewPolygon: Cesium.Entity | null = null;
let snapIndicator: Cesium.Entity | null = null;
let callbacks: DrawCallbacks | null = null;
let snapEnabled = false;
let snapThresholdPx = 12;
let snapScope: "layer" | "all" = "all";
let snapGeometries: GeometryBase[] = [];
let snapLayers: Layer[] = [];
let activeLayerId: string | null = null;

function destroyHandlerOnly() {
  if (handler) {
    handler.destroy();
    handler = null;
  }
}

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
  if (snapIndicator?.entityCollection) {
    snapIndicator.entityCollection.remove(snapIndicator);
  }
  previewLine = null;
  previewPolygon = null;
  snapIndicator = null;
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

function setSnapIndicator(viewer: Cesium.Viewer, position: PositionDegrees | null) {
  if (!position) {
    if (snapIndicator) {
      snapIndicator.show = false;
    }
    return;
  }
  if (!snapIndicator) {
    snapIndicator = viewer.entities.add({
      point: {
        pixelSize: 8,
        color: Cesium.Color.LIME,
        outlineColor: Cesium.Color.BLACK,
        outlineWidth: 1,
        disableDepthTestDistance: Number.POSITIVE_INFINITY,
      },
    });
  }
  snapIndicator.show = true;
  (snapIndicator as unknown as { position: Cesium.Cartesian3 }).position =
    Cesium.Cartesian3.fromDegrees(
    position.lon,
    position.lat,
    position.height,
  );
}

function getEffectivePosition(
  viewer: Cesium.Viewer,
  screenPosition: Cesium.Cartesian2 | undefined,
): PositionDegrees | null {
  if (!screenPosition) return null;
  let snapped: PositionDegrees | null = null;
  if (snapEnabled) {
    const snapResult = getSnappedPosition(
      viewer,
      screenPosition,
      snapGeometries,
      snapLayers,
      activeLayerId,
      snapScope,
      snapThresholdPx,
    );
    snapped = snapResult?.position ?? null;
  }
  if (snapped) {
    setSnapIndicator(viewer, snapped);
    return snapped;
  }
  setSnapIndicator(viewer, null);
  return pickWorldPosition(viewer, screenPosition);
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
    if (fixedPositions.length < 2) return;
    const positions = [...fixedPositions];
    resetDrawing();
    activeMode = "none";
    activeExtrudedHeight = null;
    destroyHandlerOnly();
    callbacks?.onGeometry("line", positions);
    callbacks?.onFinish();
    return;
  }

  if (activeMode === "polygon") {
    if (fixedPositions.length < 3) return;
    const positions = [...fixedPositions];
    const style =
      activeExtrudedHeight !== null
        ? { extrudedHeight: activeExtrudedHeight }
        : undefined;
    resetDrawing();
    activeMode = "none";
    activeExtrudedHeight = null;
    destroyHandlerOnly();
    callbacks?.onGeometry(
      "polygon",
      positions,
      style,
    );
    callbacks?.onFinish();
  }
}

export function updateDrawOptions(options?: DrawOptions) {
  snapEnabled = Boolean(options?.snapEnabled);
  snapThresholdPx = options?.snapThresholdPx ?? 12;
  snapScope = options?.snapScope ?? "all";
  snapGeometries = options?.geometries ?? [];
  snapLayers = options?.layers ?? [];
  activeLayerId = options?.activeLayerId ?? null;
}

export function setupDrawHandlers(
  viewer: Cesium.Viewer,
  mode: DrawMode,
  drawCallbacks: DrawCallbacks,
  extrudedHeight: number | null,
  options?: DrawOptions,
) {
  destroyDrawHandlers();
  callbacks = drawCallbacks;
  activeMode = mode;
  activeExtrudedHeight = extrudedHeight;
  updateDrawOptions(options);
  if (activeMode === "none") return;

  handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);

  handler.setInputAction(
    (movement: Cesium.ScreenSpaceEventHandler.PositionedEvent) => {
      if (activeMode === "none") return;
      const position = getEffectivePosition(viewer, movement.position);
      if (!position) return;

      if (activeMode === "point") {
        const positions = [position];
        resetDrawing();
        activeMode = "none";
        activeExtrudedHeight = null;
        destroyHandlerOnly();
        callbacks?.onGeometry("point", positions);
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
      const position = getEffectivePosition(viewer, movement.endPosition);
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

export function applyNumericPoint(
  viewer: Cesium.Viewer,
  distanceMeters: number,
  headingDegrees: number,
  heightMeters?: number,
) {
  if (!fixedPositions.length) return;
  const origin = fixedPositions[fixedPositions.length - 1];
  const next = computeOffsetPosition(origin, {
    distanceMeters,
    headingDegrees,
    heightMeters,
  });
  buildPreviewEntities(viewer);
  fixedPositions = [...fixedPositions, next];
  floatingPosition = next;
}

export function destroyDrawHandlers() {
  destroyHandlerOnly();
  callbacks = null;
  activeMode = "none";
  activeExtrudedHeight = null;
  resetDrawing();
}
