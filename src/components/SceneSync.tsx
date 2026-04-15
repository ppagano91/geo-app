import { useEffect } from "react";

import { syncGeometries } from "../scene/entityManager";
import { syncModels } from "../scene/modelManager";
import { getViewer } from "../scene/viewer";
import { useProjectStore } from "../store/projectStore";

export default function SceneSync() {
  const viewerReady = useProjectStore((state) => state.viewerReady);
  const models = useProjectStore((state) => state.models);
  const geometries = useProjectStore((state) => state.geometries);
  const layers = useProjectStore((state) => state.layers);
  const selectedId = useProjectStore((state) => state.selectedId);

  useEffect(() => {
    if (!viewerReady) return;
    const viewer = getViewer();
    if (!viewer) return;

    const modelLayer = layers.find((layer) => layer.type === "models");
    syncModels(viewer, models, selectedId, modelLayer);
    syncGeometries(viewer, geometries, layers, selectedId);
  }, [viewerReady, models, geometries, layers, selectedId]);

  return null;
}
