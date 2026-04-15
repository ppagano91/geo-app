import { applyNumericPoint } from "../../scene/drawManager";
import { getViewer } from "../../scene/viewer";
import { useProjectStore } from "../../store/projectStore";
import { useUiStore } from "../../store/uiStore";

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
        <h3>Precision</h3>
        <div className="field-grid">
          <label>
            Snap
            <input
              type="checkbox"
              checked={snapEnabled}
              onChange={(event) => setSnapEnabled(event.target.checked)}
            />
          </label>
          <label>
            Threshold (px)
            <input
              type="number"
              min={2}
              max={40}
              value={snapThresholdPx}
              onChange={(event) => setSnapThresholdPx(Number(event.target.value))}
            />
          </label>
          <label>
            Scope
            <select
              value={snapScope}
              onChange={(event) =>
                setSnapScope(event.target.value as typeof snapScope)
              }
            >
              <option value="all">All layers</option>
              <option value="layer">Active layer</option>
            </select>
          </label>
        </div>
        <label className="field">
          Numeric input
          <input
            type="checkbox"
            checked={numericEnabled}
            onChange={(event) => setNumericEnabled(event.target.checked)}
          />
        </label>
        <div className="field-grid">
          <label>
            Distance (m)
            <input
              type="number"
              value={numericDistance}
              onChange={(event) => setNumericDistance(Number(event.target.value))}
            />
          </label>
          <label>
            Heading (deg, from north)
            <input
              type="number"
              value={numericHeading}
              onChange={(event) => setNumericHeading(Number(event.target.value))}
            />
          </label>
          <label>
            Height (m)
            <input
              type="number"
              value={numericHeight}
              onChange={(event) => setNumericHeight(Number(event.target.value))}
            />
          </label>
        </div>
        <button
          disabled={!numericEnabled || drawMode === "none"}
          onClick={handleApply}
        >
          Apply numeric point
        </button>
      </div>
    </div>
  );
}
