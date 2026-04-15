import {
  BingMapsImageryProvider,
  BingMapsStyle,
  EllipsoidTerrainProvider,
  ProviderViewModel,
  Rectangle,
  UrlTemplateImageryProvider,
  buildModuleUrl,
  createWorldTerrainAsync,
} from "cesium";

const TRANSPARENT_TILE =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Y9vDOMAAAAASUVORK5CYII=";

function createOpenStreetMapViewModel() {
  return new ProviderViewModel({
    name: "OpenStreetMap",
    tooltip: "Mapa base callejero de OpenStreetMap.",
    iconUrl: buildModuleUrl("Widgets/Images/ImageryProviders/openStreetMap.png"),
    creationFunction: () =>
      new UrlTemplateImageryProvider({
        url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
        credit: "OpenStreetMap contributors",
      }),
  });
}

function createAerialViewModel() {
  const bingKey = import.meta.env.VITE_BING_KEY ?? "";
  const useBing = Boolean(bingKey);

  return new ProviderViewModel({
    name: useBing ? "Bing Aerial" : "World Imagery",
    tooltip: useBing
      ? "Imagen satelital de Bing Maps."
      : "Imagen satelital equivalente usando ArcGIS World Imagery.",
    iconUrl: buildModuleUrl("Widgets/Images/ImageryProviders/bingAerial.png"),
    creationFunction: () =>
      useBing
        ? BingMapsImageryProvider.fromUrl("https://dev.virtualearth.net", {
            key: bingKey,
            mapStyle: BingMapsStyle.AERIAL,
          })
        : new UrlTemplateImageryProvider({
            url: "https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
            credit: "Esri World Imagery",
          }),
  });
}

function createNoBasemapViewModel() {
  return new ProviderViewModel({
    name: "Sin mapa base",
    tooltip: "Mantiene solo entidades y modelos sobre un fondo limpio.",
    iconUrl:
      "data:image/svg+xml;utf8," +
      encodeURIComponent(
        "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' rx='12' fill='%230f172a'/><path d='M16 16 48 48M48 16 16 48' stroke='%23f8fafc' stroke-width='6' stroke-linecap='round'/></svg>",
      ),
    creationFunction: () =>
      new UrlTemplateImageryProvider({
        url: TRANSPARENT_TILE,
        rectangle: Rectangle.fromDegrees(-180, -90, 180, 90),
      }),
  });
}

function createEllipsoidTerrainViewModel() {
  return new ProviderViewModel({
    name: "Plano",
    tooltip: "Terreno elipsoidal sin relieve.",
    iconUrl: buildModuleUrl("Widgets/Images/TerrainProviders/Ellipsoid.png"),
    creationFunction: () => new EllipsoidTerrainProvider(),
  });
}

function createWorldTerrainViewModel() {
  return new ProviderViewModel({
    name: "Cesium World Terrain",
    tooltip: "Terreno global con relieve.",
    iconUrl: buildModuleUrl("Widgets/Images/TerrainProviders/CesiumWorldTerrain.png"),
    creationFunction: () => createWorldTerrainAsync(),
  });
}

export function createImageryProviderViewModels() {
  return [
    createOpenStreetMapViewModel(),
    createAerialViewModel(),
    createNoBasemapViewModel(),
  ];
}

export function createTerrainProviderViewModels() {
  return [createEllipsoidTerrainViewModel(), createWorldTerrainViewModel()];
}
