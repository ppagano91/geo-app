import { useProjectStore } from "../store/projectStore";
import { type GeoPosition } from "../types/project";

function toNumber(value: string, fallback: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function PositionEditor({
  position,
  onChange,
}: {
  position: GeoPosition;
  onChange: (next: GeoPosition) => void;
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
  const selected = useProjectStore((state) => state.selected);
  const models = useProjectStore((state) => state.models);
  const points = useProjectStore((state) => state.points);
  const lines = useProjectStore((state) => state.lines);
  const volumes = useProjectStore((state) => state.volumes);
  const updateModel = useProjectStore((state) => state.updateModel);
  const updatePoint = useProjectStore((state) => state.updatePoint);
  const updateLine = useProjectStore((state) => state.updateLine);
  const updateVolume = useProjectStore((state) => state.updateVolume);

  if (!selected) {
    return (
      <div className="panel-section">
        <h3>Inspector</h3>
        <div className="empty">Select an object to edit.</div>
      </div>
    );
  }

  if (selected.type === "model") {
    const model = models.find((item) => item.id === selected.id);
    if (!model) return null;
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

  if (selected.type === "point") {
    const point = points.find((item) => item.id === selected.id);
    if (!point) return null;
    return (
      <div className="panel-section">
        <h3>Point</h3>
        <label className="field">
          Name
          <input
            type="text"
            value={point.name}
            onChange={(event) =>
              updatePoint(point.id, { name: event.target.value })
            }
          />
        </label>
        <PositionEditor
          position={point.position}
          onChange={(position) => updatePoint(point.id, { position })}
        />
      </div>
    );
  }

  if (selected.type === "line") {
    const line = lines.find((item) => item.id === selected.id);
    if (!line) return null;
    return (
      <div className="panel-section">
        <h3>Line</h3>
        <label className="field">
          Name
          <input
            type="text"
            value={line.name}
            onChange={(event) =>
              updateLine(line.id, { name: event.target.value })
            }
          />
        </label>
        <label className="field">
          Width
          <input
            type="number"
            value={line.width}
            onChange={(event) =>
              updateLine(line.id, {
                width: toNumber(event.target.value, line.width),
              })
            }
          />
        </label>
        <div className="position-list">
          {line.positions.map((position, index) => (
            <div key={`${line.id}-${index}`} className="position-item">
              <div className="position-title">Vertex {index + 1}</div>
              <PositionEditor
                position={position}
                onChange={(next) => {
                  const nextPositions = [...line.positions];
                  nextPositions[index] = next;
                  updateLine(line.id, { positions: nextPositions });
                }}
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (selected.type === "volume") {
    const volume = volumes.find((item) => item.id === selected.id);
    if (!volume) return null;
    return (
      <div className="panel-section">
        <h3>Volume</h3>
        <label className="field">
          Name
          <input
            type="text"
            value={volume.name}
            onChange={(event) =>
              updateVolume(volume.id, { name: event.target.value })
            }
          />
        </label>
        <label className="field">
          Height
          <input
            type="number"
            value={volume.height}
            onChange={(event) =>
              updateVolume(volume.id, {
                height: toNumber(event.target.value, volume.height),
              })
            }
          />
        </label>
        <div className="position-list">
          {volume.positions.map((position, index) => (
            <div key={`${volume.id}-${index}`} className="position-item">
              <div className="position-title">Vertex {index + 1}</div>
              <PositionEditor
                position={position}
                onChange={(next) => {
                  const nextPositions = [...volume.positions];
                  nextPositions[index] = next;
                  updateVolume(volume.id, { positions: nextPositions });
                }}
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return null;
}
