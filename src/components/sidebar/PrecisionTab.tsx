import { applyNumericPoint } from "../../scene/drawManager";
import { getViewer } from "../../scene/viewer";
import { useProjectStore } from "../../store/projectStore";
import { useUiStore } from "../../store/uiStore";
import Toggle from "../ui/Toggle";

export default function PrecisionTab() {
  const drawMode = useProjectStore((state) => state.drawMode);
  const snapEnabled = useUiStore((state) => state.snapEnabled);
  const snapThresholdPx = useUiStore((state) => state.snapThresholdPx);
  const snapScope = useUiStore((state) => state.snapScope);
  const numericEnabled = useUiStore((state) => state.numericEnabled);
  const numericDistance = useUiStore((state) => state.numericDistance);
  const numericHeading = useUiStore((state) => state.numericHeading);
  const numericHeight = useUiStore((state) => state.numericHeight);
  const setSnapEnabled = useUiStore((state) => state.setSnapEnabled);
  const setSnapThresholdPx = useUiStore((state) => state.setSnapThresholdPx);
  const setSnapScope = useUiStore((state) => state.setSnapScope);
  const setNumericEnabled = useUiStore((state) => state.setNumericEnabled);
  const setNumericDistance = useUiStore((state) => state.setNumericDistance);
  const setNumericHeading = useUiStore((state) => state.setNumericHeading);
  const setNumericHeight = useUiStore((state) => state.setNumericHeight);

  const handleApply = () => {
    const viewer = getViewer();
    if (!viewer) return;
    applyNumericPoint(viewer, numericDistance, numericHeading, numericHeight);
  };

  return (
    <div className="tab-content">
      <div className="panel-section">
        <div className="section-title-row">
          <h3>Precision</h3>
          <span className="section-badge">{drawMode === "none" ? "idle" : drawMode}</span>
        </div>
        <p className="section-copy">
          Configura snap y entrada numerica con una disposicion mas clara para
          dibujar con control fino.
        </p>
      </div>
      <div className="panel-section settings-card">
        <div className="setting-row">
          <div>
            <strong>Snap</strong>
            <p className="setting-copy">
              Ajusta el anclaje a vertices cercanos visibles.
            </p>
          </div>
          <Toggle
            checked={snapEnabled}
            onChange={setSnapEnabled}
            label="Activar snap"
          />
        </div>
        <div className="field-grid precision-grid">
          <label className="field">
            Threshold (px)
            <input
              type="number"
              min={2}
              max={40}
              value={snapThresholdPx}
              onChange={(event) => setSnapThresholdPx(Number(event.target.value))}
            />
          </label>
          <label className="field">
            Scope
            <select
              value={snapScope}
              onChange={(event) =>
                setSnapScope(event.target.value as typeof snapScope)
              }
            >
              <option value="all">Todas las capas</option>
              <option value="layer">Solo capa activa</option>
            </select>
          </label>
        </div>
      </div>
      <div className="panel-section settings-card">
        <div className="setting-row">
          <div>
            <strong>Entrada numerica</strong>
            <p className="setting-copy">
              Agrega un vertice por distancia, rumbo y altura relativos al ultimo
              punto fijo.
            </p>
          </div>
          <Toggle
            checked={numericEnabled}
            onChange={setNumericEnabled}
            label="Activar entrada numerica"
          />
        </div>
        <div className="field-grid precision-grid">
          <label className="field">
            Distance (m)
            <input
              type="number"
              value={numericDistance}
              onChange={(event) => setNumericDistance(Number(event.target.value))}
            />
          </label>
          <label className="field">
            Heading (deg)
            <input
              type="number"
              value={numericHeading}
              onChange={(event) => setNumericHeading(Number(event.target.value))}
            />
          </label>
          <label className="field">
            Height (m)
            <input
              type="number"
              value={numericHeight}
              onChange={(event) => setNumericHeight(Number(event.target.value))}
            />
          </label>
        </div>
        <button
          className="primary-button"
          disabled={!numericEnabled || drawMode === "none"}
          onClick={handleApply}
        >
          Aplicar vertice numerico
        </button>
      </div>
    </div>
  );
}
