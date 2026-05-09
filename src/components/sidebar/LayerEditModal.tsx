import { useEffect, useMemo, useState } from "react";

import type { Layer, LayerUpdates } from "../../types/layers";
import Toggle from "../ui/Toggle";

type LayerEditModalProps = {
  layer: Layer | null;
  onClose: () => void;
  onUpdate: (id: string, updates: LayerUpdates) => void;
};

export default function LayerEditModal({
  layer,
  onClose,
  onUpdate,
}: LayerEditModalProps) {
  const [draft, setDraft] = useState<Layer | null>(null);

  useEffect(() => {
    if (!layer) {
      setDraft(null);
      return;
    }

    setDraft({
      ...layer,
      style: { ...layer.style },
      polygonStyle: { ...layer.polygonStyle },
    });
  }, [layer]);

  useEffect(() => {
    if (!layer) return undefined;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [layer, onClose]);

  const supportsPolygonControls = useMemo(
    () => draft?.type !== "models",
    [draft],
  );

  if (!layer || !draft) return null;

  const handleSave = () => {
    const nextName = draft.name.trim();

    onUpdate(layer.id, {
      name: nextName || layer.name,
      visible: draft.visible,
      style: { ...draft.style },
      polygonStyle: {
        ...draft.polygonStyle,
        extrudedHeight: Number.isFinite(draft.polygonStyle.extrudedHeight)
          ? draft.polygonStyle.extrudedHeight
          : layer.polygonStyle.extrudedHeight,
      },
    });
    onClose();
  };

  return (
    <div className="layer-modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="layer-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Editar capa"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="layer-modal-header">
          <div>
            <h3>Editar capa</h3>
            <p className="layer-modal-subtitle">
              Ajusta la configuracion visual y la extrusión por defecto solo para{" "}
              <strong>{layer.name}</strong>.
            </p>
          </div>
          <button type="button" className="layer-modal-close" onClick={onClose}>
            Cancelar
          </button>
        </div>

        <div className="layer-modal-section">
          <div className="layer-modal-section-header">
            <h4>General</h4>
            <span className="tag">{draft.type}</span>
          </div>
          <label className="field">
            Nombre de capa
            <input
              type="text"
              value={draft.name}
              onChange={(event) =>
                setDraft((current) =>
                  current
                    ? {
                        ...current,
                        name: event.target.value,
                      }
                    : current,
                )
              }
            />
          </label>
          <div className="field-grid layer-modal-grid">
            <label>
              Visible
              <div className="modal-toggle-row">
                <Toggle
                  checked={draft.visible}
                  onChange={(visible) =>
                    setDraft((current) =>
                      current
                        ? {
                            ...current,
                            visible,
                          }
                        : current,
                    )
                  }
                  label={`Visibilidad de ${draft.name}`}
                />
              </div>
            </label>
          </div>
        </div>

        <div className="layer-modal-section">
          <div className="layer-modal-section-header">
            <h4>Estilo</h4>
            <span className="layer-modal-helper">Aplica solo a esta capa</span>
          </div>
          <div className="field-grid layer-modal-grid">
            <label className="field color-field">
              Color
              <div className="color-input-row">
                <input
                  type="color"
                  value={draft.style.color}
                  onChange={(event) =>
                    setDraft((current) =>
                      current
                        ? {
                            ...current,
                            style: {
                              ...current.style,
                              color: event.target.value,
                            },
                          }
                        : current,
                    )
                  }
                />
                <span className="color-chip-value">{draft.style.color}</span>
              </div>
            </label>

            <label className="field slider-field">
              <span className="field-label-row">
                <span>Opacidad</span>
                <strong>{Math.round(draft.style.opacity * 100)}%</strong>
              </span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={draft.style.opacity}
                onChange={(event) =>
                  setDraft((current) =>
                    current
                      ? {
                          ...current,
                          style: {
                            ...current.style,
                            opacity: Number(event.target.value),
                          },
                        }
                      : current,
                  )
                }
              />
            </label>

            <label className="field slider-field">
              <span className="field-label-row">
                <span>Grosor</span>
                <strong>{draft.style.lineWidth}px</strong>
              </span>
              <input
                type="range"
                min={1}
                max={12}
                step={1}
                value={draft.style.lineWidth}
                onChange={(event) =>
                  setDraft((current) =>
                    current
                      ? {
                          ...current,
                          style: {
                            ...current.style,
                            lineWidth: Number(event.target.value),
                          },
                        }
                      : current,
                  )
                }
              />
            </label>
          </div>
        </div>

        {supportsPolygonControls ? (
          <div className="layer-modal-section">
            <div className="layer-modal-section-header">
              <h4>Extrusion de poligonos</h4>
              <span className="layer-modal-helper">Por defecto para la capa</span>
            </div>
            <div className="field-grid layer-modal-grid">
              <label>
                Activar extrusion
                <div className="modal-toggle-row">
                  <Toggle
                    checked={draft.polygonStyle.extrusionEnabled}
                    onChange={(extrusionEnabled) =>
                      setDraft((current) =>
                        current
                          ? {
                              ...current,
                              polygonStyle: {
                                ...current.polygonStyle,
                                extrusionEnabled,
                              },
                            }
                          : current,
                      )
                    }
                    label={`Extrusion por defecto de ${draft.name}`}
                  />
                </div>
              </label>

              <label className="field">
                Extruded height (m)
                <input
                  type="number"
                  min={0}
                  step={1}
                  value={draft.polygonStyle.extrudedHeight}
                  disabled={!draft.polygonStyle.extrusionEnabled}
                  onChange={(event) =>
                    setDraft((current) =>
                      current
                        ? {
                            ...current,
                            polygonStyle: {
                              ...current.polygonStyle,
                              extrudedHeight: Number(event.target.value),
                            },
                          }
                        : current,
                    )
                  }
                />
              </label>
            </div>
          </div>
        ) : null}

        <div className="layer-modal-actions">
          <button type="button" onClick={onClose}>
            Cancelar
          </button>
          <button type="button" className="primary-button" onClick={handleSave}>
            Guardar cambios
          </button>
        </div>
      </div>
    </div>
  );
}
