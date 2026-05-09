import { deleteGeometry } from "../scene/entityManager";
import { useProjectStore } from "../store/projectStore";

export default function LayerPanel() {
  const layers = useProjectStore((state) => state.layers);
  const geometries = useProjectStore((state) => state.geometries);
  const activeLayerId = useProjectStore((state) => state.activeLayerId);
  const updateLayer = useProjectStore((state) => state.updateLayer);
  const moveLayer = useProjectStore((state) => state.moveLayer);
  const setActiveLayerId = useProjectStore((state) => state.setActiveLayerId);
  const updateGeometry = useProjectStore((state) => state.updateGeometry);
  const selectId = useProjectStore((state) => state.selectId);
  const selectedId = useProjectStore((state) => state.selectedId);

  return (
    <div className="panel-section">
      <h3>Layers</h3>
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
              >
                {layer.name}
                {activeLayerId === layer.id ? " (active)" : ""}
              </button>
              <div className="layer-controls">
                <button
                  disabled={index === 0}
                  onClick={() => moveLayer(layer.id, "up")}
                >
                  Up
                </button>
                <button
                  disabled={index === layers.length - 1}
                  onClick={() => moveLayer(layer.id, "down")}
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
              </div>
            </div>
            <label className="field">
              Name
              <input
                type="text"
                value={layer.name}
                onChange={(event) =>
                  updateLayer(layer.id, { name: event.target.value })
                }
              />
            </label>
            <div className="field-grid">
              <label>
                Color
                <input
                  type="color"
                  value={layer.style.color}
                  onChange={(event) =>
                    updateLayer(layer.id, {
                      style: { color: event.target.value },
                    })
                  }
                />
              </label>
              <label>
                Opacity
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={layer.style.opacity}
                  onChange={(event) =>
                    updateLayer(layer.id, {
                      style: { opacity: Number(event.target.value) },
                    })
                  }
                />
              </label>
              <label>
                Width
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={layer.style.lineWidth}
                  onChange={(event) =>
                    updateLayer(layer.id, {
                      style: { lineWidth: Number(event.target.value) },
                    })
                  }
                />
              </label>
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
  );
}
