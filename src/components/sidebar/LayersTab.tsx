import { useMemo, useState } from "react";

import { deleteGeometry } from "../../scene/entityManager";
import { useProjectStore } from "../../store/projectStore";
import LayerEditModal from "./LayerEditModal";

export default function LayersTab() {
  const layers = useProjectStore((state) => state.layers);
  const geometries = useProjectStore((state) => state.geometries);
  const activeLayerId = useProjectStore((state) => state.activeLayerId);
  const selectedId = useProjectStore((state) => state.selectedId);
  const updateLayer = useProjectStore((state) => state.updateLayer);
  const moveLayer = useProjectStore((state) => state.moveLayer);
  const setActiveLayerId = useProjectStore((state) => state.setActiveLayerId);
  const updateGeometry = useProjectStore((state) => state.updateGeometry);
  const selectId = useProjectStore((state) => state.selectId);
  const [editingLayerId, setEditingLayerId] = useState<string | null>(null);

  const editingLayer = useMemo(
    () => layers.find((layer) => layer.id === editingLayerId) ?? null,
    [layers, editingLayerId],
  );

  return (
    <div className="tab-content">
      <div className="panel-section">
        <h3>Capas</h3>
        {layers.map((layer, index) => {
          const layerGeometries = geometries.filter(
            (geometry) => geometry.layerId === layer.id,
          );
          return (
            <div key={layer.id} className="layer-block">
              <div className="layer-header">
                <button
                  className="link"
                  onClick={() => setActiveLayerId(layer.id)}
                  title="Seleccionar capa activa"
                >
                  {layer.name}
                  {activeLayerId === layer.id ? " (active)" : ""}
                </button>
                <div className="layer-controls">
                  <button
                    disabled={index === 0}
                    onClick={() => moveLayer(layer.id, "up")}
                    title="Mover arriba"
                  >
                    Up
                  </button>
                  <button
                    disabled={index === layers.length - 1}
                    onClick={() => moveLayer(layer.id, "down")}
                    title="Mover abajo"
                  >
                    Down
                  </button>
                  <label className="inline">
                    Visible
                    <input
                      type="checkbox"
                      checked={layer.visible}
                      onChange={(event) =>
                        updateLayer(layer.id, { visible: event.target.checked })
                      }
                    />
                  </label>
                  <button onClick={() => setEditingLayerId(layer.id)}>Editar</button>
                </div>
              </div>
              <div className="feature-list">
                {layerGeometries.length ? (
                  layerGeometries.map((geometry) => (
                    <div
                      key={geometry.id}
                      className={`scene-item ${
                        selectedId === geometry.id ? "selected" : ""
                      }`}
                    >
                      <button
                        className="link"
                        onClick={() => selectId(geometry.id)}
                        title="Seleccionar feature"
                      >
                        {geometry.name ?? geometry.id.slice(0, 6)}{" "}
                        <span className="tag">{geometry.kind}</span>
                      </button>
                      <label className="inline">
                        Visible
                        <input
                          type="checkbox"
                          checked={geometry.visible}
                          onChange={(event) =>
                            updateGeometry(geometry.id, {
                              visible: event.target.checked,
                            })
                          }
                        />
                      </label>
                      <button
                        className="danger"
                        onClick={() => deleteGeometry(geometry.id)}
                      >
                        Delete
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="empty">No features in this layer.</div>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <LayerEditModal
        layer={editingLayer}
        onClose={() => setEditingLayerId(null)}
        onUpdate={updateLayer}
      />
    </div>
  );
}
