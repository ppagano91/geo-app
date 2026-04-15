import { clearAllGeometries, deleteGeometry } from "../../scene/entityManager";
import { getViewer } from "../../scene/viewer";
import { useProjectStore } from "../../store/projectStore";
import { useUiStore } from "../../store/uiStore";
import { createId } from "../../utils/id";

type ToolbarAction = {
  id: string;
  label: string;
  title: string;
  onClick: () => void;
  disabled?: boolean;
  isActive?: boolean;
};

export default function MapToolbar() {
  const viewerReady = useProjectStore((state) => state.viewerReady);
  const drawMode = useProjectStore((state) => state.drawMode);
  const selectedId = useProjectStore((state) => state.selectedId);
  const geometries = useProjectStore((state) => state.geometries);
  const setDrawMode = useProjectStore((state) => state.setDrawMode);
  const addModel = useProjectStore((state) => state.addModel);
  const togglePrecisionPanel = useUiStore((state) => state.togglePrecisionPanel);
  const precisionPanelOpen = useUiStore((state) => state.precisionPanelOpen);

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
      position: { lon, lat, height },
      rotation: { heading: 0, pitch: 0, roll: 0 },
      scale: 1,
    });
  };

  const handleDeleteSelected = () => {
    if (!selectedId) return;
    if (geometries.some((item) => item.id === selectedId)) {
      deleteGeometry(selectedId);
    }
  };

  const actions: ToolbarAction[] = [
    {
      id: "add-model",
      label: "M",
      title: "Add Model",
      onClick: handleAddModel,
      disabled: !viewerReady,
    },
    {
      id: "point",
      label: "P",
      title: "Draw Point",
      onClick: () => setDrawMode(drawMode === "point" ? "none" : "point"),
      disabled: !viewerReady,
      isActive: drawMode === "point",
    },
    {
      id: "line",
      label: "L",
      title: "Draw Line",
      onClick: () => setDrawMode(drawMode === "line" ? "none" : "line"),
      disabled: !viewerReady,
      isActive: drawMode === "line",
    },
    {
      id: "polygon",
      label: "Pg",
      title: "Draw Polygon",
      onClick: () => setDrawMode(drawMode === "polygon" ? "none" : "polygon"),
      disabled: !viewerReady,
      isActive: drawMode === "polygon",
    },
    {
      id: "delete-selected",
      label: "Del",
      title: "Delete Selected",
      onClick: handleDeleteSelected,
      disabled: !selectedId,
    },
    {
      id: "clear-all",
      label: "Clr",
      title: "Clear All",
      onClick: clearAllGeometries,
      disabled: !geometries.length,
    },
    {
      id: "toggle-precision",
      label: "Pr",
      title: "Toggle Precision Panel",
      onClick: togglePrecisionPanel,
      isActive: precisionPanelOpen,
    },
  ];

  return (
    <div className="map-control map-toolbar">
      {actions.map((action) => (
        <button
          key={action.id}
          className={`map-toolbar-button ${action.isActive ? "active" : ""}`}
          title={action.title}
          onClick={action.onClick}
          disabled={action.disabled}
        >
          {action.label}
        </button>
      ))}
    </div>
  );
}
