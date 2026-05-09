import * as Cesium from "cesium";

import type { GeometryBase } from "../types/geometry";
import type { Layer } from "../types/layers";
import { geoToCartesian } from "../utils/geo";
import { getViewer } from "./viewer";
import { useProjectStore } from "../store/projectStore";

const geometryEntities = new Map<string, Cesium.Entity>();
let selectionHandler: Cesium.ScreenSpaceEventHandler | null = null;

function getPolygonHeightInfo(positions: GeometryBase["positionsDegrees"]) {
  if (!positions.length) return { baseHeight: 0 };
  const heights = positions.map((pos) => pos.height);
  return { baseHeight: Math.min(...heights) };
}

export function syncGeometries(
  viewer: Cesium.Viewer,
  geometries: GeometryBase[],
  layers: Layer[],
  selectedId: string | null,
) {
  const incomingIds = new Set(geometries.map((item) => item.id));
  const layerById = new Map(layers.map((layer) => [layer.id, layer]));

  for (const geometry of geometries) {
    const existing = geometryEntities.get(geometry.id);
    const isSelected = selectedId === geometry.id;
    const positions = geometry.positionsDegrees.map(geoToCartesian);
    const layer = layerById.get(geometry.layerId);
    const visible = (layer?.visible ?? true) && geometry.visible;
    const colorSource =
      geometry.styleOverride?.color ?? layer?.style.color ?? "#ff9900";
    const opacitySource =
      geometry.styleOverride?.opacity ?? layer?.style.opacity ?? 1;
    const lineWidthSource =
      geometry.styleOverride?.lineWidth ?? layer?.style.lineWidth ?? 3;
    const pointSizeSource =
      geometry.styleOverride?.pointSize ?? Math.max(6, lineWidthSource * 2);
    const baseColor = Cesium.Color.fromCssColorString(colorSource).withAlpha(
      Math.max(0, Math.min(1, opacitySource)),
    );

    if (geometry.kind === "point") {
      const position = positions[0];
      if (!position) continue;
      if (!existing) {
        const entity = viewer.entities.add({
          id: geometry.id,
          name: geometry.name ?? geometry.id,
          show: visible,
          position,
          point: {
            pixelSize: isSelected ? pointSizeSource + 2 : pointSizeSource,
            color: isSelected ? Cesium.Color.YELLOW : baseColor,
            outlineColor: Cesium.Color.BLACK,
            outlineWidth: 1,
            heightReference: geometry.style?.clampToGround
              ? Cesium.HeightReference.CLAMP_TO_GROUND
              : Cesium.HeightReference.NONE,
          },
        });
        geometryEntities.set(geometry.id, entity);
      } else {
        const entity = existing as Cesium.Entity;
        entity.name = geometry.name ?? geometry.id;
        entity.show = visible;
        (entity as unknown as { position: Cesium.Cartesian3 }).position =
          position;
        if (entity.point) {
          (entity.point as unknown as { pixelSize: number }).pixelSize = isSelected
            ? pointSizeSource + 2
            : pointSizeSource;
          (entity.point as unknown as { color: Cesium.Color }).color = isSelected
            ? Cesium.Color.YELLOW
            : baseColor;
          (
            entity.point as unknown as {
              heightReference: Cesium.HeightReference;
            }
          ).heightReference = geometry.style?.clampToGround
            ? Cesium.HeightReference.CLAMP_TO_GROUND
            : Cesium.HeightReference.NONE;
        }
      }
    }

    if (geometry.kind === "line") {
      if (!existing) {
        const entity = viewer.entities.add({
          id: geometry.id,
          name: geometry.name ?? geometry.id,
          show: visible,
          polyline: {
            positions,
            width: isSelected ? lineWidthSource + 2 : lineWidthSource,
            material: isSelected ? Cesium.Color.YELLOW : baseColor,
            clampToGround: Boolean(geometry.style?.clampToGround),
            zIndex: layer?.zIndex,
          },
        });
        geometryEntities.set(geometry.id, entity);
      } else if (existing.polyline) {
        const entity = existing as Cesium.Entity;
        entity.name = geometry.name ?? geometry.id;
        entity.show = visible;
        (
          existing.polyline as unknown as {
            positions: Cesium.Cartesian3[];
          }
        ).positions = positions;
        (existing.polyline as unknown as { width: number }).width = isSelected
          ? lineWidthSource + 2
          : lineWidthSource;
        (
          existing.polyline as unknown as {
            material: Cesium.Color;
          }
        ).material = isSelected ? Cesium.Color.YELLOW : baseColor;
        (
          existing.polyline as unknown as {
            clampToGround: boolean;
          }
        ).clampToGround = Boolean(geometry.style?.clampToGround);
        (
          existing.polyline as unknown as {
            zIndex?: number;
          }
        ).zIndex = layer?.zIndex;
      }
    }

    if (geometry.kind === "polygon") {
      const { baseHeight } = getPolygonHeightInfo(geometry.positionsDegrees);
      const heightDelta =
        typeof geometry.style?.extrudedHeight === "number"
          ? geometry.style.extrudedHeight
          : layer?.polygonStyle.extrusionEnabled
            ? layer.polygonStyle.extrudedHeight
            : undefined;
      const extrudedHeight =
        typeof heightDelta === "number" ? baseHeight + heightDelta : undefined;
      const clampToGround = Boolean(geometry.style?.clampToGround);
      const polygonDefinition = {
        hierarchy: new Cesium.PolygonHierarchy(positions),
        material: isSelected
          ? Cesium.Color.YELLOW.withAlpha(0.45)
          : baseColor.withAlpha(Math.max(0, Math.min(1, opacitySource))),
        outline: true,
        outlineColor: isSelected ? Cesium.Color.YELLOW : Cesium.Color.BLACK,
        perPositionHeight: !clampToGround,
        height: clampToGround ? undefined : baseHeight,
        heightReference: clampToGround
          ? Cesium.HeightReference.CLAMP_TO_GROUND
          : Cesium.HeightReference.NONE,
        extrudedHeight,
        zIndex: layer?.zIndex,
      };

      if (!existing) {
        const entity = viewer.entities.add({
          id: geometry.id,
          name: geometry.name ?? geometry.id,
          show: visible,
          polygon: polygonDefinition,
        });
        geometryEntities.set(geometry.id, entity);
      } else if (existing.polygon) {
        const entity = existing as Cesium.Entity;
        entity.name = geometry.name ?? geometry.id;
        entity.show = visible;
        (
          existing.polygon as unknown as {
            hierarchy: Cesium.PolygonHierarchy;
          }
        ).hierarchy = polygonDefinition.hierarchy;
        (
          existing.polygon as unknown as {
            material: Cesium.Color;
          }
        ).material = polygonDefinition.material;
        (existing.polygon as unknown as { outline: boolean }).outline = true;
        (
          existing.polygon as unknown as {
            outlineColor: Cesium.Color;
          }
        ).outlineColor = polygonDefinition.outlineColor;
        (
          existing.polygon as unknown as {
            perPositionHeight: boolean;
          }
        ).perPositionHeight = polygonDefinition.perPositionHeight;
        (
          existing.polygon as unknown as {
            height?: number;
          }
        ).height = polygonDefinition.height;
        (
          existing.polygon as unknown as {
            heightReference: Cesium.HeightReference;
          }
        ).heightReference = polygonDefinition.heightReference;
        (
          existing.polygon as unknown as {
            extrudedHeight?: number;
          }
        ).extrudedHeight = polygonDefinition.extrudedHeight;
        (
          existing.polygon as unknown as {
            zIndex?: number;
          }
        ).zIndex = polygonDefinition.zIndex;
      }

      if (existing) {
        existing.show = visible;
      }
    }
  }

  for (const [id, entity] of geometryEntities) {
    if (!incomingIds.has(id)) {
      viewer.entities.remove(entity);
      geometryEntities.delete(id);
    }
  }
}

export function deleteGeometry(id: string) {
  const viewer = getViewer();
  const entity = geometryEntities.get(id);
  if (viewer && entity) {
    viewer.entities.remove(entity);
  }
  geometryEntities.delete(id);
  useProjectStore.getState().deleteGeometry(id);
}

export function clearAllGeometries() {
  const viewer = getViewer();
  if (viewer) {
    for (const entity of geometryEntities.values()) {
      viewer.entities.remove(entity);
    }
  }
  geometryEntities.clear();
  useProjectStore.getState().clearGeometries();
}

export function setupSelectionHandlers(viewer: Cesium.Viewer) {
  if (selectionHandler) return;
  selectionHandler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);
  selectionHandler.setInputAction(
    (movement: Cesium.ScreenSpaceEventHandler.PositionedEvent) => {
      const { drawMode, selectId } = useProjectStore.getState();
      if (drawMode !== "none") return;
      const picked = viewer.scene.pick(movement.position);
      if (!Cesium.defined(picked) || !picked?.id) {
        selectId(null);
        return;
      }
      const entity = picked.id as Cesium.Entity;
      const entityId = typeof entity.id === "string" ? entity.id : null;
      const state = useProjectStore.getState();
      if (
        entityId &&
        (geometryEntities.has(entityId) ||
          state.models.some((item) => item.id === entityId))
      ) {
        selectId(entityId);
      } else {
        selectId(null);
      }
    },
    Cesium.ScreenSpaceEventType.LEFT_CLICK,
  );
}

export function destroySelectionHandlers() {
  if (selectionHandler) {
    selectionHandler.destroy();
    selectionHandler = null;
  }
}
