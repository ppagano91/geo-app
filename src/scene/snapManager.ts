import * as Cesium from "cesium";

import type { GeometryBase, PositionDegrees } from "../types/geometry";
import type { Layer } from "../types/layers";

type SnapResult = {
  position: PositionDegrees;
  kind: "vertex" | "segment";
};

function toScreen(
  viewer: Cesium.Viewer,
  position: PositionDegrees,
): Cesium.Cartesian2 | null {
  const cartesian = Cesium.Cartesian3.fromDegrees(
    position.lon,
    position.lat,
    position.height,
  );
  const screen = Cesium.SceneTransforms.wgs84ToWindowCoordinates(
    viewer.scene,
    cartesian,
  );
  return screen ?? null;
}

function screenDistance(a: Cesium.Cartesian2, b: Cesium.Cartesian2) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}

function closestPointOnSegment2D(
  p: Cesium.Cartesian2,
  a: Cesium.Cartesian2,
  b: Cesium.Cartesian2,
) {
  const abx = b.x - a.x;
  const aby = b.y - a.y;
  const abLenSq = abx * abx + aby * aby;
  if (abLenSq === 0) return { t: 0, point: a };
  const apx = p.x - a.x;
  const apy = p.y - a.y;
  const t = Math.max(0, Math.min(1, (apx * abx + apy * aby) / abLenSq));
  return { t, point: new Cesium.Cartesian2(a.x + abx * t, a.y + aby * t) };
}

export function getSnappedPosition(
  viewer: Cesium.Viewer,
  screenPosition: Cesium.Cartesian2,
  geometries: GeometryBase[],
  layers: Layer[],
  activeLayerId: string | null,
  scope: "layer" | "all",
  thresholdPx: number,
): SnapResult | null {
  const layerById = new Map(layers.map((layer) => [layer.id, layer]));
  let best: { distance: number; result: SnapResult } | null = null;

  const eligible = geometries.filter((geometry) => {
    const layer = layerById.get(geometry.layerId);
    if (!layer?.visible || !geometry.visible) return false;
    if (scope === "layer") {
      return activeLayerId ? geometry.layerId === activeLayerId : true;
    }
    return true;
  });

  for (const geometry of eligible) {
    const positions = geometry.positionsDegrees;
    for (const vertex of positions) {
      const screen = toScreen(viewer, vertex);
      if (!screen) continue;
      const distance = screenDistance(screenPosition, screen);
      if (distance <= thresholdPx) {
        if (!best || distance < best.distance) {
          best = { distance, result: { position: vertex, kind: "vertex" } };
        }
      }
    }

    if (positions.length < 2) continue;
    const segmentCount =
      geometry.kind === "polygon" ? positions.length : positions.length - 1;
    for (let i = 0; i < segmentCount; i += 1) {
      const start = positions[i];
      const end = positions[(i + 1) % positions.length];
      const startScreen = toScreen(viewer, start);
      const endScreen = toScreen(viewer, end);
      if (!startScreen || !endScreen) continue;
      const { t, point } = closestPointOnSegment2D(
        screenPosition,
        startScreen,
        endScreen,
      );
      const distance = screenDistance(screenPosition, point);
      if (distance > thresholdPx) continue;

      const startCartesian = Cesium.Cartesian3.fromDegrees(
        start.lon,
        start.lat,
        start.height,
      );
      const endCartesian = Cesium.Cartesian3.fromDegrees(
        end.lon,
        end.lat,
        end.height,
      );
      const lerp = Cesium.Cartesian3.lerp(
        startCartesian,
        endCartesian,
        t,
        new Cesium.Cartesian3(),
      );
      const cartographic = Cesium.Cartographic.fromCartesian(lerp);
      const snapped: PositionDegrees = {
        lon: Cesium.Math.toDegrees(cartographic.longitude),
        lat: Cesium.Math.toDegrees(cartographic.latitude),
        height: cartographic.height,
      };

      if (!best || distance < best.distance) {
        best = { distance, result: { position: snapped, kind: "segment" } };
      }
    }
  }

  return best?.result ?? null;
}
