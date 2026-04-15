import { clearAllGeometries, deleteGeometry } from "../../scene/entityManager";
import { getViewer } from "../../scene/viewer";
import { useProjectStore } from "../../store/projectStore";
import { createId } from "../../utils/id";
import {
  ClearIcon,
  LineIcon,
  ModelIcon,
  PointIcon,
  PolygonIcon,
  TrashIcon,
} from "../ui/Icons";
import type { ReactNode } from "react";

type ToolbarAction = {
  id: string;
  title: string;
  icon: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  isActive?: boolean;
  tone?: "default" | "danger";
};

export default function MapToolbar() {
  const viewerReady = useProjectStore((state) => state.viewerReady);
  const drawMode = useProjectStore((state) => state.drawMode);
  const selectedId = useProjectStore((state) => state.selectedId);
  const geometries = useProjectStore((state) => state.geometries);
  const models = useProjectStore((state) => state.models);
  const setDrawMode = useProjectStore((state) => state.setDrawMode);
  const addModel = useProjectStore((state) => state.addModel);
  const removeModel = useProjectStore((state) => state.removeModel);

  const handleClearAll = () => {
    clearAllGeometries();
    for (const model of models) {
      removeModel(model.id);
    }
  };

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

  const handleDeleteSelected = () => {
    if (!selectedId) return;
    if (geometries.some((item) => item.id === selectedId)) {
      deleteGeometry(selectedId);
      return;
    }
    if (models.some((item) => item.id === selectedId)) {
      removeModel(selectedId);
    }
  };

  const actions: ToolbarAction[] = [
    {
      id: "add-model",
      title: "Agregar modelo 3D",
      icon: <ModelIcon />,
      onClick: handleAddModel,
      disabled: !viewerReady,
    },
    {
      id: "point",
      title: "Dibujar punto",
      icon: <PointIcon />,
      onClick: () => setDrawMode(drawMode === "point" ? "none" : "point"),
      disabled: !viewerReady,
      isActive: drawMode === "point",
    },
    {
      id: "line",
      title: "Dibujar linea",
      icon: <LineIcon />,
      onClick: () => setDrawMode(drawMode === "line" ? "none" : "line"),
      disabled: !viewerReady,
      isActive: drawMode === "line",
    },
    {
      id: "polygon",
      title: "Dibujar poligono",
      icon: <PolygonIcon />,
      onClick: () => setDrawMode(drawMode === "polygon" ? "none" : "polygon"),
      disabled: !viewerReady,
      isActive: drawMode === "polygon",
    },
    {
      id: "delete-selected",
      title: "Eliminar seleccionado",
      icon: <TrashIcon />,
      onClick: handleDeleteSelected,
      disabled: !selectedId,
      tone: "danger",
    },
    {
      id: "clear-all",
      title: "Limpiar todo",
      icon: <ClearIcon />,
      onClick: handleClearAll,
      disabled: !geometries.length && !models.length,
      tone: "danger",
    },
  ];

  return (
    <div className="map-control map-toolbar" role="toolbar" aria-label="Herramientas de dibujo">
      {actions.map((action) => (
        <button
          key={action.id}
          type="button"
          className={`map-toolbar-button ${action.isActive ? "active" : ""} ${
            action.tone === "danger" ? "danger" : ""
          }`}
          title={action.title}
          aria-label={action.title}
          aria-pressed={action.isActive}
          onClick={action.onClick}
          disabled={action.disabled}
        >
          <span className="map-toolbar-icon">{action.icon}</span>
        </button>
      ))}
    </div>
  );
}
