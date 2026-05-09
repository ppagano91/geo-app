import { useState } from "react";

import { LayersIcon } from "../ui/Icons";
import { useProjectStore } from "../../store/projectStore";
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

  return (
    <div className="panel">
      <div className="sidebar-header">
        <div className="sidebar-title-row">
          <span className="sidebar-brand-icon">
            <LayersIcon size={18} />
          </span>
          <div>
            <h2>Geo Viewer</h2>
            <p className="subtitle">
              BaseLayerPicker nativo, herramientas GIS y capas organizadas.
            </p>
          </div>
        </div>
        <div className="sidebar-status">
          <span className="status-pill">
            Modo: {drawMode === "none" ? "idle" : drawMode}
          </span>
          <span className="status-pill">
            Extrusion:{" "}
            {polygonExtrudedHeight === null
              ? "off"
              : `${polygonExtrudedHeight} m`}
          </span>
        </div>
      </div>
      <SidebarTabs activeTab={activeTab} onChange={setActiveTab} />
      <div className="sidebar-body">
        {activeTab === "layers" && <LayersTab />}
        {activeTab === "precision" && <PrecisionTab />}
        {activeTab === "project" && <ProjectTab />}
        <div className="panel-section compact status-card">
          <h3>Dibujo activo</h3>
          <p className="section-copy">
            Doble click para cerrar lineas y poligonos. Las alturas negativas
            siguen permitidas para trabajo en subsuelo.
          </p>
          <label className="field">
            Extrusion de poligono (m)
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
