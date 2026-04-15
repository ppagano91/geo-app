import * as Cesium from "cesium";
import { type Model3D } from "../types/project";
import type { Layer } from "../types/layers";
import { geoToCartesian } from "../utils/geo";

const modelEntities = new Map<string, Cesium.Entity>();

function buildOrientation(model: Model3D) {
  const position = geoToCartesian(model.position);
  const hpr = new Cesium.HeadingPitchRoll(
    Cesium.Math.toRadians(model.rotation.heading),
    Cesium.Math.toRadians(model.rotation.pitch),
    Cesium.Math.toRadians(model.rotation.roll),
  );
  return Cesium.Transforms.headingPitchRollQuaternion(position, hpr);
}

export function syncModels(
  viewer: Cesium.Viewer,
  models: Model3D[],
  selectedId: string | null,
  layer?: Layer,
) {
  const incomingIds = new Set(models.map((model) => model.id));

  for (const model of models) {
    const existing = modelEntities.get(model.id);
    const position = geoToCartesian(model.position);
    const orientation = buildOrientation(model);
    const visible = (layer?.visible ?? true) && model.visible;
    if (!existing) {
      const entity = viewer.entities.add({
        id: model.id,
        name: model.name,
        show: visible,
        position,
        orientation,
        model: {
          uri: model.uri,
          scale: model.scale,
          minimumPixelSize: 64,
          silhouetteColor: Cesium.Color.YELLOW,
          silhouetteSize: selectedId === model.id ? 2 : 0,
          color: Cesium.Color.WHITE,
        },
      });
      modelEntities.set(model.id, entity);
    } else {
      const existingModel = existing as Cesium.Entity;
      existingModel.name = model.name;
      existingModel.show = visible;
      (existingModel as unknown as { position: Cesium.Cartesian3 }).position =
        position;
      (
        existingModel as unknown as {
          orientation: Cesium.Quaternion;
        }
      ).orientation = orientation;
      if (existing.model) {
        (existing.model as unknown as { scale: number }).scale = model.scale;
        (
          existing.model as unknown as {
            silhouetteSize: number;
          }
        ).silhouetteSize = selectedId === model.id ? 2 : 0;
      }
    }
  }

  for (const [id, entity] of modelEntities) {
    if (!incomingIds.has(id)) {
      viewer.entities.remove(entity);
      modelEntities.delete(id);
    }
  }
}
