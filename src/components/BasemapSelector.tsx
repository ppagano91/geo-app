import { useUiStore, type BasemapType } from "../store/uiStore";

export default function BasemapSelector() {
  const basemapType = useUiStore((state) => state.basemapType);
  const setBasemapType = useUiStore((state) => state.setBasemapType);

  return (
    <div className="panel-section">
      <h3>Basemap</h3>
      <label className="field">
        Map base
        <select
          value={basemapType}
          onChange={(event) =>
            setBasemapType(event.target.value as BasemapType)
          }
        >
          <option value="bing-aerial">Bing Aerial</option>
          <option value="osm">OpenStreetMap</option>
          <option value="esri-world">Esri World Imagery</option>
          <option value="none">No basemap</option>
        </select>
      </label>
    </div>
  );
}
