import { useState } from "react";

import { useProjectStore } from "../../store/projectStore";
import { useUiStore } from "../../store/uiStore";
import LayersTab from "./LayersTab";
import PrecisionTab from "./PrecisionTab";
import ProjectTab from "./ProjectTab";
import SidebarTabs, { type SidebarTabId } from "./SidebarTabs";

export default function Sidebar() {
  const [activeTab, setActiveTab] = useState<SidebarTabId>("layers");
  const drawMode = useProjectStore((state) => state.drawMode);
  const polygonExtrudedHeight = useProjectStore(
    (state) => state.polygonExtrudedHeight,
  );
  const setPolygonExtrudedHeight = useProjectStore(
    (state) => state.setPolygonExtrudedHeight,
  );
  const precisionPanelOpen = useUiStore((state) => state.precisionPanelOpen);

  return (
    <div className="panel">
      <div className="sidebar-header">
        <h2>GeoApp MVP</h2>
        <p className="subtitle">
          Doble click para finalizar lineas/poligonos. Alturas negativas para
          subsuelo.
        </p>
      </div>
      <SidebarTabs activeTab={activeTab} onChange={setActiveTab} />
      <div className="sidebar-body">
        {activeTab === "layers" && <LayersTab />}
        {activeTab === "precision" && <PrecisionTab />}
        {activeTab === "project" && <ProjectTab />}
        {precisionPanelOpen && activeTab !== "precision" ? (
          <div className="panel-section compact">
            <h3>Precision (quick)</h3>
            <button onClick={() => setActiveTab("precision")}>
              Abrir tab Precision
            </button>
          </div>
        ) : null}
        <div className="panel-section compact">
          <h3>Dibujo</h3>
          <div className="scene-item">
            <span>Modo activo</span>
            <strong>{drawMode}</strong>
          </div>
          <label className="field">
            Extrusion poligono (m)
            <input
              type="number"
              value={polygonExtrudedHeight ?? ""}
              onChange={(event) => {
                const value = event.target.value;
                setPolygonExtrudedHeight(value === "" ? null : Number(value));
              }}
            />
          </label>
        </div>
      </div>
    </div>
  );
}
