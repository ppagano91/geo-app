import * as Cesium from "cesium";

import type { PositionDegrees } from "../types/geometry";

export type NumericInput = {
  distanceMeters: number;
  headingDegrees: number;
  heightMeters?: number;
};

export function computeOffsetPosition(
  origin: PositionDegrees,
  input: NumericInput,
): PositionDegrees {
  const originCartesian = Cesium.Cartesian3.fromDegrees(
    origin.lon,
    origin.lat,
    origin.height,
  );
  const enuTransform = Cesium.Transforms.eastNorthUpToFixedFrame(originCartesian);
  const headingRad = Cesium.Math.toRadians(input.headingDegrees);
  const east = Math.sin(headingRad) * input.distanceMeters;
  const north = Math.cos(headingRad) * input.distanceMeters;
  const up = input.heightMeters ?? 0;
  const localOffset = new Cesium.Cartesian3(east, north, up);
  const resultCartesian = Cesium.Matrix4.multiplyByPoint(
    enuTransform,
    localOffset,
    new Cesium.Cartesian3(),
  );
  const cartographic = Cesium.Cartographic.fromCartesian(resultCartesian);
  return {
    lon: Cesium.Math.toDegrees(cartographic.longitude),
    lat: Cesium.Math.toDegrees(cartographic.latitude),
    height: cartographic.height,
  };
}
