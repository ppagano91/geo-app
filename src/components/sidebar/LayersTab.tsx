import { useMemo, useState } from "react";

import { deleteGeometry } from "../../scene/entityManager";
import { useProjectStore } from "../../store/projectStore";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  EditIcon,
  LayersIcon,
  LineIcon,
  ModelIcon,
  PointIcon,
  PolygonIcon,
  TrashIcon,
} from "../ui/Icons";
import Toggle from "../ui/Toggle";
import LayerEditModal from "./LayerEditModal";

export default function LayersTab() {
  const layers = useProjectStore((state) => state.layers);
  const geometries = useProjectStore((state) => state.geometries);
  const models = useProjectStore((state) => state.models);
  const activeLayerId = useProjectStore((state) => state.activeLayerId);
  const selectedId = useProjectStore((state) => state.selectedId);
  const updateLayer = useProjectStore((state) => state.updateLayer);
  const moveLayer = useProjectStore((state) => state.moveLayer);
  const setActiveLayerId = useProjectStore((state) => state.setActiveLayerId);
  const updateGeometry = useProjectStore((state) => state.updateGeometry);
  const updateModel = useProjectStore((state) => state.updateModel);
  const removeModel = useProjectStore((state) => state.removeModel);
  const selectId = useProjectStore((state) => state.selectId);
  const [editingLayerId, setEditingLayerId] = useState<string | null>(null);

  const editingLayer = useMemo(
    () => layers.find((layer) => layer.id === editingLayerId) ?? null,
    [layers, editingLayerId],
  );

  return (
    <div className="tab-content layers-tab">
      <div className="panel-section compact">
        <div className="section-title-row">
          <h3>Capas</h3>
          <span className="section-badge">{layers.length}</span>
        </div>
        <p className="section-copy">
          Activa una capa para dibujar sobre ella y controla la visibilidad de
          cada entidad sin perder sincronizacion con Cesium.
        </p>
      </div>
      <div className="panel-section">
        <div className="section-title-row">
          <h3>Contenido</h3>
          <span className="section-badge">
            {geometries.length + models.length} items
          </span>
        </div>
        {layers.map((layer, index) => {
          const layerGeometries = geometries.filter(
            (geometry) => geometry.layerId === layer.id,
          );
          const layerModels = layer.type === "models" ? models : [];
          return (
            <div key={layer.id} className="layer-block">
              <div className="layer-header">
                <div className="layer-heading">
                  <button
                    className="link layer-title-button"
                    onClick={() => setActiveLayerId(layer.id)}
                    title="Seleccionar capa activa"
                  >
                    <span className="layer-icon">
                      {layer.type === "models" ? (
                        <ModelIcon size={16} />
                      ) : (
                        <LayersIcon size={16} />
                      )}
                    </span>
                    <span>
                      {layer.name}
                      {/* {activeLayerId === layer.id ? (
                        <span className="tag active-tag">Activa</span>
                      ) : null} */}
                    </span>
                  </button>
                  <span className="layer-meta">
                    {layer.type === "models"
                      ? `${layerModels.length} modelos`
                      : `${layerGeometries.length} geometrias`}
                  </span>
                </div>
                <div className="layer-controls">
                  <button
                    type="button"
                    className="icon-button"
                    disabled={index === 0}
                    onClick={() => moveLayer(layer.id, "up")}
                    title="Mover capa arriba"
                  >
                    <ArrowUpIcon size={14} />
                  </button>
                  <button
                    type="button"
                    className="icon-button"
                    disabled={index === layers.length - 1}
                    onClick={() => moveLayer(layer.id, "down")}
                    title="Mover capa abajo"
                  >
                    <ArrowDownIcon size={14} />
                  </button>
                  <Toggle
                    checked={layer.visible}
                    onChange={(visible) => updateLayer(layer.id, { visible })}
                    label={`Visibilidad de ${layer.name}`}
                  />
                  <button
                    type="button"
                    className="icon-button"
                    title="Editar capa"
                    onClick={() => setEditingLayerId(layer.id)}
                  >
                    <EditIcon size={14} />
                  </button>
                </div>
              </div>
              <div className="feature-list">
                {layer.type !== "models" ? (
                  <>
                    <div className="feature-group-title">Geometrias</div>
                    {layerGeometries.length ? (
                      layerGeometries.map((geometry) => (
                        <div
                          key={geometry.id}
                          className={`scene-item feature-item ${
                            selectedId === geometry.id ? "selected" : ""
                          }`}
                        >
                          <button
                            className="link feature-link"
                            onClick={() => selectId(geometry.id)}
                            title="Seleccionar geometria"
                          >
                            <span className="feature-icon">
                              {geometry.kind === "point" ? (
                                <PointIcon size={15} />
                              ) : geometry.kind === "line" ? (
                                <LineIcon size={15} />
                              ) : (
                                <PolygonIcon size={15} />
                              )}
                            </span>
                            <span className="feature-copy">
                              <span>
                                {geometry.name ?? geometry.id.slice(0, 6)}
                              </span>
                              <span className="tag">{geometry.kind}</span>
                            </span>
                          </button>
                          <div className="feature-actions">
                            <Toggle
                              checked={geometry.visible}
                              onChange={(visible) =>
                                updateGeometry(geometry.id, { visible })
                              }
                              label={`Visibilidad de ${geometry.name ?? geometry.id}`}
                            />
                            <button
                              type="button"
                              className="icon-button danger"
                              title="Eliminar geometria"
                              onClick={() => deleteGeometry(geometry.id)}
                            >
                              <TrashIcon size={14} />
                            </button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="empty">Sin geometrias en esta capa.</div>
                    )}
                  </>
                ) : null}

                {layer.type === "models" ? (
                  <>
                    <div className="feature-group-title">Modelos 3D</div>
                    {layerModels.length ? (
                      layerModels.map((model) => (
                        <div
                          key={model.id}
                          className={`scene-item feature-item ${
                            selectedId === model.id ? "selected" : ""
                          }`}
                        >
                          <button
                            className="link feature-link"
                            onClick={() => selectId(model.id)}
                            title="Seleccionar modelo"
                          >
                            <span className="feature-icon">
                              <ModelIcon size={15} />
                            </span>
                            <span className="feature-copy">
                              <span>{model.name}</span>
                              <span className="tag">modelo</span>
                            </span>
                          </button>
                          <div className="feature-actions">
                            <Toggle
                              checked={model.visible}
                              onChange={(visible) =>
                                updateModel(model.id, { visible })
                              }
                              label={`Visibilidad de ${model.name}`}
                            />
                            <button
                              type="button"
                              className="icon-button danger"
                              title="Eliminar modelo"
                              onClick={() => removeModel(model.id)}
                            >
                              <TrashIcon size={14} />
                            </button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="empty">Todavia no hay modelos 3D.</div>
                    )}
                  </>
                ) : null}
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
