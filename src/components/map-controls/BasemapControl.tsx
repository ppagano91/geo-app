import { useState } from "react";

import { useProjectStore } from "../../store/projectStore";
import { useUiStore, type BasemapType } from "../../store/uiStore";

const BASEMAP_OPTIONS: Array<{ value: BasemapType; label: string }> = [
  { value: "osm", label: "OpenStreetMap" },
  { value: "bing-aerial", label: "Bing Aerial" },
  { value: "esri-world", label: "Esri World Imagery" },
  { value: "none", label: "Sin mapa base" },
];

export default function BasemapControl() {
  const viewerReady = useProjectStore((state) => state.viewerReady);
  const basemapType = useUiStore((state) => state.basemapType);
  const setBasemapType = useUiStore((state) => state.setBasemapType);
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="map-control basemap-control">
      <button
        className="map-control-button"
        disabled={!viewerReady}
        onClick={() => setIsOpen((current) => !current)}
        title="Cambiar mapa base"
      >
        Basemap
      </button>
      {isOpen ? (
        <div className="map-control-menu">
          {BASEMAP_OPTIONS.map((option) => (
            <button
              key={option.value}
              className={`map-control-menu-item ${
                option.value === basemapType ? "selected" : ""
              }`}
              onClick={() => {
                setBasemapType(option.value);
                setIsOpen(false);
              }}
            >
              {option.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
