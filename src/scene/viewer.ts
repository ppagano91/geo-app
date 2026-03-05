import { Viewer, Terrain, Ion, Cartesian3, ScreenSpaceEventType } from "cesium";

import "cesium/Build/Cesium/Widgets/widgets.css";

let viewer: Viewer | null = null;

export function createViewer(container: HTMLDivElement): Viewer {
  if (viewer) return viewer;

  // Token de Cesium Ion
  Ion.defaultAccessToken = import.meta.env.VITE_CESIUM_TOKEN ?? "";

  viewer = new Viewer(container, {
    terrain: Terrain.fromWorldTerrain(),
    timeline: false,
    animation: false,
    baseLayerPicker: false,
    sceneModePicker: false,
    navigationHelpButton: true,
    homeButton: true,
    geocoder: false,
    infoBox: false,
    selectionIndicator: false,
    shouldAnimate: true,
  });

  // Permitir objetos debajo del terreno
  viewer.scene.globe.depthTestAgainstTerrain = false;

  // Evitar colisión automática cámara-terreno
  viewer.scene.screenSpaceCameraController.enableCollisionDetection = false;

  // Remover doble click zoom
  viewer.cesiumWidget.screenSpaceEventHandler.removeInputAction(
    ScreenSpaceEventType.LEFT_DOUBLE_CLICK,
  );

  // Vista inicial Buenos Aires
  viewer.camera.setView({
    destination: Cartesian3.fromDegrees(-58.3816, -34.6037, 3000),
  });

  return viewer;
}

export function getViewer(): Viewer | null {
  return viewer;
}

export function destroyViewer() {
  if (viewer) {
    viewer.destroy();
    viewer = null;
  }
}
