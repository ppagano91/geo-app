import * as Cesium from "cesium";

import type { GeometryBase } from "../types/geometry";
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

function buildPolygonMaterial(isSelected: boolean) {
  return (isSelected ? Cesium.Color.YELLOW : Cesium.Color.DODGERBLUE).withAlpha(
    0.45,
  );
}

export function syncGeometries(
  viewer: Cesium.Viewer,
  geometries: GeometryBase[],
  selectedId: string | null,
) {
  const incomingIds = new Set(geometries.map((item) => item.id));

  for (const geometry of geometries) {
    const existing = geometryEntities.get(geometry.id);
    const isSelected = selectedId === geometry.id;
    const positions = geometry.positionsDegrees.map(geoToCartesian);

    if (geometry.kind === "point") {
      const position = positions[0];
      if (!position) continue;
      if (!existing) {
        const entity = viewer.entities.add({
          id: geometry.id,
          name: geometry.name ?? geometry.id,
          position,
          point: {
            pixelSize: isSelected ? 12 : 9,
            color: isSelected ? Cesium.Color.YELLOW : Cesium.Color.CYAN,
            outlineColor: Cesium.Color.BLACK,
            outlineWidth: 1,
            heightReference: geometry.style?.clampToGround
              ? Cesium.HeightReference.CLAMP_TO_GROUND
              : Cesium.HeightReference.NONE,
          },
        });
        geometryEntities.set(geometry.id, entity);
      } else {
        existing.name = geometry.name ?? geometry.id;
        existing.position = position;
        if (existing.point) {
          existing.point.pixelSize = isSelected ? 12 : 9;
          existing.point.color = isSelected
            ? Cesium.Color.YELLOW
            : Cesium.Color.CYAN;
          existing.point.heightReference = geometry.style?.clampToGround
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
          polyline: {
            positions,
            width: isSelected ? 5 : 3,
            material: isSelected ? Cesium.Color.YELLOW : Cesium.Color.ORANGE,
            clampToGround: Boolean(geometry.style?.clampToGround),
          },
        });
        geometryEntities.set(geometry.id, entity);
      } else if (existing.polyline) {
        existing.name = geometry.name ?? geometry.id;
        existing.polyline.positions = positions;
        existing.polyline.width = isSelected ? 5 : 3;
        existing.polyline.material = isSelected
          ? Cesium.Color.YELLOW
          : Cesium.Color.ORANGE;
        existing.polyline.clampToGround = Boolean(geometry.style?.clampToGround);
      }
    }

    if (geometry.kind === "polygon") {
      const { baseHeight } = getPolygonHeightInfo(geometry.positionsDegrees);
      const heightDelta = geometry.style?.extrudedHeight;
      const extrudedHeight =
        typeof heightDelta === "number" ? baseHeight + heightDelta : undefined;
      const clampToGround = Boolean(geometry.style?.clampToGround);
      const polygonDefinition = {
        hierarchy: new Cesium.PolygonHierarchy(positions),
        material: buildPolygonMaterial(isSelected),
        outline: true,
        outlineColor: isSelected ? Cesium.Color.YELLOW : Cesium.Color.BLACK,
        perPositionHeight: !clampToGround,
        height: clampToGround ? undefined : baseHeight,
        heightReference: clampToGround
          ? Cesium.HeightReference.CLAMP_TO_GROUND
          : Cesium.HeightReference.NONE,
        extrudedHeight,
      };

      if (!existing) {
        const entity = viewer.entities.add({
          id: geometry.id,
          name: geometry.name ?? geometry.id,
          polygon: polygonDefinition,
        });
        geometryEntities.set(geometry.id, entity);
      } else if (existing.polygon) {
        existing.name = geometry.name ?? geometry.id;
        existing.polygon.hierarchy = polygonDefinition.hierarchy;
        existing.polygon.material = polygonDefinition.material;
        existing.polygon.outline = true;
        existing.polygon.outlineColor = polygonDefinition.outlineColor;
        existing.polygon.perPositionHeight = polygonDefinition.perPositionHeight;
        existing.polygon.height = polygonDefinition.height;
        existing.polygon.heightReference = polygonDefinition.heightReference;
        existing.polygon.extrudedHeight = polygonDefinition.extrudedHeight;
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
      if (entityId && geometryEntities.has(entityId)) {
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
