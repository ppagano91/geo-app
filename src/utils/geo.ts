import * as Cesium from "cesium";
import type { PositionDegrees } from "../types/geometry";

export function cartesianToGeo(cartesian: Cesium.Cartesian3): PositionDegrees {
  const cartographic = Cesium.Cartographic.fromCartesian(cartesian);
  return {
    lon: Cesium.Math.toDegrees(cartographic.longitude),
    lat: Cesium.Math.toDegrees(cartographic.latitude),
    height: cartographic.height,
  };
}

export function geoToCartesian(position: PositionDegrees): Cesium.Cartesian3 {
  return Cesium.Cartesian3.fromDegrees(
    position.lon,
    position.lat,
    position.height,
  );
}
