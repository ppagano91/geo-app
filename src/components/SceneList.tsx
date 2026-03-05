import { deleteGeometry } from "../scene/entityManager";
import { useProjectStore } from "../store/projectStore";
import type { GeometryBase } from "../types/geometry";

type ItemProps = {
  name: string;
  kind: GeometryBase["kind"];
  selected: boolean;
  onSelect: () => void;
  onDelete: () => void;
};

function SceneItem({ name, kind, selected, onSelect, onDelete }: ItemProps) {
  return (
    <div className={`scene-item ${selected ? "selected" : ""}`}>
      <button className="link" onClick={onSelect}>
        {name} <span className="tag">{kind}</span>
      </button>
      <button className="danger" onClick={onDelete}>
        Delete
      </button>
    </div>
  );
}

function getDisplayName(geometry: GeometryBase) {
  if (geometry.name) return geometry.name;
  return geometry.id.slice(0, 6);
}

export default function SceneList() {
  const models = useProjectStore((state) => state.models);
  const geometries = useProjectStore((state) => state.geometries);
  const selectedId = useProjectStore((state) => state.selectedId);
  const selectId = useProjectStore((state) => state.selectId);
  const removeModel = useProjectStore((state) => state.removeModel);

  return (
    <div className="panel-section">
      <h3>Scene Objects</h3>
      <div className="scene-group">
        <div className="group-title">Models</div>
        {models.length ? (
          models.map((model) => (
            <div
              key={model.id}
              className={`scene-item ${
                selectedId === model.id ? "selected" : ""
              }`}
            >
              <button className="link" onClick={() => selectId(model.id)}>
                {model.name}
              </button>
              <button className="danger" onClick={() => removeModel(model.id)}>
                Delete
              </button>
            </div>
          ))
        ) : (
          <div className="empty">No models yet.</div>
        )}
      </div>
      <div className="scene-group">
        <div className="group-title">Geometries</div>
        {geometries.length ? (
          geometries.map((geometry) => (
            <SceneItem
              key={geometry.id}
              name={getDisplayName(geometry)}
              kind={geometry.kind}
              selected={selectedId === geometry.id}
              onSelect={() => selectId(geometry.id)}
              onDelete={() => deleteGeometry(geometry.id)}
            />
          ))
        ) : (
          <div className="empty">No geometries yet.</div>
        )}
      </div>
    </div>
  );
}
