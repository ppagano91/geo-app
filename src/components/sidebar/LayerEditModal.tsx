import type { Layer } from "../../types/layers";
import Toggle from "../ui/Toggle";

type LayerEditModalProps = {
  layer: Layer | null;
  onClose: () => void;
  onUpdate: (id: string, updates: Partial<Layer>) => void;
};

export default function LayerEditModal({
  layer,
  onClose,
  onUpdate,
}: LayerEditModalProps) {
  if (!layer) return null;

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
          <h3>Editar capa</h3>
          <button type="button" className="icon-button" onClick={onClose}>
            Cerrar
          </button>
        </div>
        <label className="field">
          Nombre
          <input
            type="text"
            value={layer.name}
            onChange={(event) => onUpdate(layer.id, { name: event.target.value })}
          />
        </label>
        <div className="field-grid">
          <label>
            Color
            <input
              type="color"
              value={layer.color}
              onChange={(event) => onUpdate(layer.id, { color: event.target.value })}
            />
          </label>
          <label>
            Opacidad
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={layer.opacity}
              onChange={(event) =>
                onUpdate(layer.id, { opacity: Number(event.target.value) })
              }
            />
          </label>
          <label>
            Grosor
            <input
              type="number"
              min={1}
              max={10}
              value={layer.lineWidth}
              onChange={(event) =>
                onUpdate(layer.id, { lineWidth: Number(event.target.value) })
              }
            />
          </label>
          <label>
            Visible
            <div className="modal-toggle-row">
              <Toggle
                checked={layer.visible}
                onChange={(visible) => onUpdate(layer.id, { visible })}
                label={`Visibilidad de ${layer.name}`}
              />
            </div>
          </label>
        </div>
      </div>
    </div>
  );
}
