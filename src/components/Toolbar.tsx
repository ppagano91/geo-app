import type { ChangeEvent } from "react";
import { useRef } from "react";

import { finishDrawing } from "../scene/drawManager";
import { clearAllGeometries, deleteGeometry } from "../scene/entityManager";
import { getViewer } from "../scene/viewer";
import { useProjectStore } from "../store/projectStore";
import { createId } from "../utils/id";
import { downloadProject, parseProject } from "../utils/projectIO";

export default function Toolbar() {
  const viewerReady = useProjectStore((state) => state.viewerReady);
  const drawMode = useProjectStore((state) => state.drawMode);
  const polygonExtrudedHeight = useProjectStore(
    (state) => state.polygonExtrudedHeight,
  );
  const setPolygonExtrudedHeight = useProjectStore(
    (state) => state.setPolygonExtrudedHeight,
  );
  const selectedId = useProjectStore((state) => state.selectedId);
  const geometries = useProjectStore((state) => state.geometries);
  const setDrawMode = useProjectStore((state) => state.setDrawMode);
  const addModel = useProjectStore((state) => state.addModel);
  const replaceProject = useProjectStore((state) => state.replaceProject);
  const getProjectState = useProjectStore((state) => state.getProjectState);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleAddModel = () => {
    const filename = window.prompt(
      "GLB filename in /public/models (e.g. sample.glb)",
    );
    if (!filename) return;
    const viewer = getViewer();
    const cameraPosition = viewer?.camera.positionCartographic;
    const lon = cameraPosition
      ? (cameraPosition.longitude * 180) / Math.PI
      : -58.3816;
    const lat = cameraPosition
      ? (cameraPosition.latitude * 180) / Math.PI
      : -34.6037;
    const height = cameraPosition?.height ?? 50;
    const cleanName = filename.split("/").pop() ?? filename;
    addModel({
      id: createId("model"),
      name: cleanName,
      uri: `/models/${cleanName}`,
      visible: true,
      position: { lon, lat, height },
      rotation: { heading: 0, pitch: 0, roll: 0 },
      scale: 1,
    });
  };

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

  const handleDeleteSelected = () => {
    if (!selectedId) return;
    if (geometries.some((item) => item.id === selectedId)) {
      deleteGeometry(selectedId);
    }
  };

  return (
    <div className="panel-section">
      <div className="button-row">
        <button disabled={!viewerReady} onClick={handleAddModel}>
          Add Model
        </button>
        <button
          className={drawMode === "point" ? "active" : ""}
          disabled={!viewerReady}
          onClick={() => setDrawMode(drawMode === "point" ? "none" : "point")}
        >
          Draw Point
        </button>
        <button
          className={drawMode === "line" ? "active" : ""}
          disabled={!viewerReady}
          onClick={() => setDrawMode(drawMode === "line" ? "none" : "line")}
        >
          Draw Line
        </button>
        <button
          className={drawMode === "polygon" ? "active" : ""}
          disabled={!viewerReady}
          onClick={() =>
            setDrawMode(drawMode === "polygon" ? "none" : "polygon")
          }
        >
          Draw Polygon
        </button>
        <button
          disabled={!viewerReady || drawMode === "none"}
          onClick={() => finishDrawing()}
        >
          Finish
        </button>
      </div>
      <label className="field">
        Polygon extruded height (m, optional)
        <input
          type="number"
          value={polygonExtrudedHeight ?? ""}
          onChange={(event) => {
            const value = event.target.value;
            setPolygonExtrudedHeight(value === "" ? null : Number(value));
          }}
        />
      </label>
      <div className="button-row">
        <button disabled={!selectedId} onClick={handleDeleteSelected}>
          Delete Selected
        </button>
        <button disabled={!geometries.length} onClick={clearAllGeometries}>
          Clear All
        </button>
      </div>
      <div className="button-row">
        <button onClick={handleSave}>Save Project</button>
        <button onClick={handleLoad}>Load Project</button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json"
          onChange={onFileChange}
          hidden
        />
      </div>
    </div>
  );
}
