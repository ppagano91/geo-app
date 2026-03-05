import * as Cesium from "cesium";
import type { GeoPosition } from "../types/project";

export function cartesianToGeo(cartesian: Cesium.Cartesian3): GeoPosition {
  const cartographic = Cesium.Cartographic.fromCartesian(cartesian);
  return {
    lon: Cesium.Math.toDegrees(cartographic.longitude),
    lat: Cesium.Math.toDegrees(cartographic.latitude),
    height: cartographic.height,
  };
}

export function geoToCartesian(position: GeoPosition): Cesium.Cartesian3 {
  return Cesium.Cartesian3.fromDegrees(
    position.lon,
    position.lat,
    position.height,
  );
}
