import { useProjectStore } from "../store/projectStore";
import { type SceneObjectType } from "../types/project";

type ItemProps = {
  id: string;
  name: string;
  type: SceneObjectType;
};

function SceneItem({ id, name, type }: ItemProps) {
  const selected = useProjectStore((state) => state.selected);
  const selectObject = useProjectStore((state) => state.selectObject);
  const removeModel = useProjectStore((state) => state.removeModel);
  const removePoint = useProjectStore((state) => state.removePoint);
  const removeLine = useProjectStore((state) => state.removeLine);
  const removeVolume = useProjectStore((state) => state.removeVolume);

  const isSelected = selected?.id === id && selected?.type === type;
  const handleSelect = () => selectObject({ id, type });
  const handleDelete = () => {
    if (type === "model") removeModel(id);
    if (type === "point") removePoint(id);
    if (type === "line") removeLine(id);
    if (type === "volume") removeVolume(id);
  };

  return (
    <div className={`scene-item ${isSelected ? "selected" : ""}`}>
      <button className="link" onClick={handleSelect}>
        {name}
      </button>
      <button className="danger" onClick={handleDelete}>
        Delete
      </button>
    </div>
  );
}

export default function SceneList() {
  const models = useProjectStore((state) => state.models);
  const points = useProjectStore((state) => state.points);
  const lines = useProjectStore((state) => state.lines);
  const volumes = useProjectStore((state) => state.volumes);

  return (
    <div className="panel-section">
      <h3>Scene Objects</h3>
      <div className="scene-group">
        <div className="group-title">Models</div>
        {models.length ? (
          models.map((model) => (
            <SceneItem
              key={model.id}
              id={model.id}
              name={model.name}
              type="model"
            />
          ))
        ) : (
          <div className="empty">No models yet.</div>
        )}
      </div>
      <div className="scene-group">
        <div className="group-title">Points</div>
        {points.length ? (
          points.map((point) => (
            <SceneItem
              key={point.id}
              id={point.id}
              name={point.name}
              type="point"
            />
          ))
        ) : (
          <div className="empty">No points yet.</div>
        )}
      </div>
      <div className="scene-group">
        <div className="group-title">Lines</div>
        {lines.length ? (
          lines.map((line) => (
            <SceneItem
              key={line.id}
              id={line.id}
              name={line.name}
              type="line"
            />
          ))
        ) : (
          <div className="empty">No lines yet.</div>
        )}
      </div>
      <div className="scene-group">
        <div className="group-title">Volumes</div>
        {volumes.length ? (
          volumes.map((volume) => (
            <SceneItem
              key={volume.id}
              id={volume.id}
              name={volume.name}
              type="volume"
            />
          ))
        ) : (
          <div className="empty">No volumes yet.</div>
        )}
      </div>
    </div>
  );
}
