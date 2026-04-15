import * as Cesium from "cesium";

import type { BasemapType } from "../store/uiStore";
import { getViewer } from "./viewer";

let currentBasemap: Cesium.ImageryLayer | null = null;
let currentType: BasemapType = "osm";

function buildProvider(type: BasemapType): Cesium.ImageryProvider | null {
  if (type === "none") return null;
  if (type === "osm") {
    return new Cesium.OpenStreetMapImageryProvider({
      url: "https://a.tile.openstreetmap.org/",
    });
  }
  if (type === "esri-world") {
    return new Cesium.UrlTemplateImageryProvider({
      url: "https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    });
  }
  if (type === "bing-aerial") {
    const key = import.meta.env.VITE_BING_KEY ?? "";
    if (!key) {
      return new Cesium.OpenStreetMapImageryProvider({
        url: "https://a.tile.openstreetmap.org/",
      });
    }
    return new Cesium.BingMapsImageryProvider({
      url: "https://dev.virtualearth.net",
      key,
      mapStyle: Cesium.BingMapsStyle.AERIAL,
    });
  }
  return null;
}

export function setBasemap(type: BasemapType) {
  const viewer = getViewer();
  if (!viewer) return;
  currentType = type;
  const layers = viewer.imageryLayers;
  if (currentBasemap) {
    layers.remove(currentBasemap, true);
    currentBasemap = null;
  }
  const provider = buildProvider(type);
  if (!provider) return;
  currentBasemap = layers.addImageryProvider(provider, 0);
}

export function getBasemap() {
  return currentType;
}
