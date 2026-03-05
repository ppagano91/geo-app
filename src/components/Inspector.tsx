import { useProjectStore } from "../store/projectStore";
import type { GeometryBase, PositionDegrees } from "../types/geometry";

function toNumber(value: string, fallback: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function PositionEditor({
  position,
  onChange,
}: {
  position: PositionDegrees;
  onChange: (next: PositionDegrees) => void;
}) {
  return (
    <div className="field-grid">
      <label>
        Lon
        <input
          type="number"
          value={position.lon}
          onChange={(event) =>
            onChange({
              ...position,
              lon: toNumber(event.target.value, position.lon),
            })
          }
        />
      </label>
      <label>
        Lat
        <input
          type="number"
          value={position.lat}
          onChange={(event) =>
            onChange({
              ...position,
              lat: toNumber(event.target.value, position.lat),
            })
          }
        />
      </label>
      <label>
        Height
        <input
          type="number"
          value={position.height}
          onChange={(event) =>
            onChange({
              ...position,
              height: toNumber(event.target.value, position.height),
            })
          }
        />
      </label>
    </div>
  );
}

export default function Inspector() {
  const selectedId = useProjectStore((state) => state.selectedId);
  const models = useProjectStore((state) => state.models);
  const geometries = useProjectStore((state) => state.geometries);
  const updateModel = useProjectStore((state) => state.updateModel);
  const updateGeometry = useProjectStore((state) => state.updateGeometry);

  if (!selectedId) {
    return (
      <div className="panel-section">
        <h3>Inspector</h3>
        <div className="empty">Select an object to edit.</div>
      </div>
    );
  }

  const model = models.find((item) => item.id === selectedId);
  if (model) {
    return (
      <div className="panel-section">
        <h3>Model</h3>
        <label className="field">
          Name
          <input
            type="text"
            value={model.name}
            onChange={(event) =>
              updateModel(model.id, { name: event.target.value })
            }
          />
        </label>
        <PositionEditor
          position={model.position}
          onChange={(position) => updateModel(model.id, { position })}
        />
        <div className="field-grid">
          <label>
            Heading
            <input
              type="number"
              value={model.rotation.heading}
              onChange={(event) =>
                updateModel(model.id, {
                  rotation: {
                    ...model.rotation,
                    heading: toNumber(
                      event.target.value,
                      model.rotation.heading,
                    ),
                  },
                })
              }
            />
          </label>
          <label>
            Pitch
            <input
              type="number"
              value={model.rotation.pitch}
              onChange={(event) =>
                updateModel(model.id, {
                  rotation: {
                    ...model.rotation,
                    pitch: toNumber(event.target.value, model.rotation.pitch),
                  },
                })
              }
            />
          </label>
          <label>
            Roll
            <input
              type="number"
              value={model.rotation.roll}
              onChange={(event) =>
                updateModel(model.id, {
                  rotation: {
                    ...model.rotation,
                    roll: toNumber(event.target.value, model.rotation.roll),
                  },
                })
              }
            />
          </label>
          <label>
            Scale
            <input
              type="number"
              value={model.scale}
              onChange={(event) =>
                updateModel(model.id, {
                  scale: toNumber(event.target.value, model.scale),
                })
              }
            />
          </label>
        </div>
      </div>
    );
  }

  const geometry = geometries.find((item) => item.id === selectedId);
  if (!geometry) return null;

  const handleUpdate = (updates: Partial<GeometryBase>) =>
    updateGeometry(geometry.id, updates);

  return (
    <div className="panel-section">
      <h3>{geometry.kind[0].toUpperCase() + geometry.kind.slice(1)}</h3>
      <label className="field">
        Name
        <input
          type="text"
          value={geometry.name ?? ""}
          onChange={(event) => handleUpdate({ name: event.target.value })}
        />
      </label>
      {geometry.kind === "polygon" && (
        <label className="field">
          Extruded height
          <input
            type="number"
            value={geometry.style?.extrudedHeight ?? ""}
            onChange={(event) => {
              const value = event.target.value;
              handleUpdate({
                style: {
                  ...geometry.style,
                  extrudedHeight: value === "" ? undefined : Number(value),
                },
              });
            }}
          />
        </label>
      )}
      <label className="field">
        Clamp to ground
        <input
          type="checkbox"
          checked={Boolean(geometry.style?.clampToGround)}
          onChange={(event) =>
            handleUpdate({
              style: {
                ...geometry.style,
                clampToGround: event.target.checked,
              },
            })
          }
        />
      </label>
      <div className="position-list">
        {geometry.positionsDegrees.map((position, index) => (
          <div key={`${geometry.id}-${index}`} className="position-item">
            <div className="position-title">Vertex {index + 1}</div>
            <PositionEditor
              position={position}
              onChange={(next) => {
                const nextPositions = [...geometry.positionsDegrees];
                nextPositions[index] = next;
                handleUpdate({ positionsDegrees: nextPositions });
              }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
