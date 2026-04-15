import type { ChangeEvent } from "react";
import { useRef } from "react";

import Inspector from "../Inspector";
import { useProjectStore } from "../../store/projectStore";
import { downloadProject, parseProject } from "../../utils/projectIO";

export default function ProjectTab() {
  const layers = useProjectStore((state) => state.layers);
  const models = useProjectStore((state) => state.models);
  const geometries = useProjectStore((state) => state.geometries);
  const selectedId = useProjectStore((state) => state.selectedId);
  const replaceProject = useProjectStore((state) => state.replaceProject);
  const getProjectState = useProjectStore((state) => state.getProjectState);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleSave = () => {
    downloadProject(getProjectState(), "project.json");
  };

  const handleLoad = () => {
    fileInputRef.current?.click();
  };

  const onFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const project = parseProject(text);
    if (!project) {
      window.alert("Invalid project JSON.");
      return;
    }
    replaceProject(project);
    event.target.value = "";
  };

  return (
    <div className="tab-content">
      <div className="panel-section">
        <h3>Proyecto</h3>
        <div className="button-row">
          <button onClick={handleSave}>Guardar proyecto JSON</button>
          <button onClick={handleLoad}>Cargar proyecto JSON</button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json"
          onChange={onFileChange}
          hidden
        />
      </div>
      <div className="panel-section">
        <h3>Escena</h3>
        <div className="scene-group">
          <div className="scene-item">
            <span>Capas</span>
            <strong>{layers.length}</strong>
          </div>
          <div className="scene-item">
            <span>Geometrias</span>
            <strong>{geometries.length}</strong>
          </div>
          <div className="scene-item">
            <span>Modelos</span>
            <strong>{models.length}</strong>
          </div>
          <div className="scene-item">
            <span>Seleccion</span>
            <strong>{selectedId ?? "Ninguna"}</strong>
          </div>
        </div>
      </div>
      {models.length ? (
        <div className="panel-section">
          <h3>Modelos cargados</h3>
          <div className="scene-group">
            {models.map((model) => (
              <div key={model.id} className="scene-item">
                <span>{model.name}</span>
                <span className="empty">{model.id.slice(0, 6)}</span>
              </div>
            ))}
          </div>
        </div>
      ) : null}
      <Inspector />
    </div>
  );
}
