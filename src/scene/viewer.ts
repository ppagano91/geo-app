import { Viewer, Ion, Cartesian3, ScreenSpaceEventType } from "cesium";

import "cesium/Build/Cesium/Widgets/widgets.css";
import {
  createImageryProviderViewModels,
  createTerrainProviderViewModels,
} from "./basemapManager";

let viewer: Viewer | null = null;

export function createViewer(container: HTMLDivElement): Viewer {
  if (viewer) return viewer;

  Ion.defaultAccessToken = import.meta.env.VITE_CESIUM_TOKEN ?? "";
  const imageryProviderViewModels = createImageryProviderViewModels();
  const terrainProviderViewModels = createTerrainProviderViewModels();

  viewer = new Viewer(container, {
    timeline: false,
    animation: false,
    baseLayerPicker: true,
    sceneModePicker: false,
    navigationHelpButton: true,
    homeButton: true,
    geocoder: false,
    infoBox: false,
    selectionIndicator: false,
    shouldAnimate: true,
    imageryProviderViewModels,
    terrainProviderViewModels,
    selectedImageryProviderViewModel: imageryProviderViewModels[0],
    selectedTerrainProviderViewModel: terrainProviderViewModels[1],
  });

  viewer.scene.globe.depthTestAgainstTerrain = false;
  viewer.scene.screenSpaceCameraController.enableCollisionDetection = false;

  viewer.cesiumWidget.screenSpaceEventHandler.removeInputAction(
    ScreenSpaceEventType.LEFT_DOUBLE_CLICK,
  );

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
