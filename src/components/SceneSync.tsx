import { useEffect } from "react";

import { syncGeometries } from "../scene/entityManager";
import { syncModels } from "../scene/modelManager";
import { getViewer } from "../scene/viewer";
import { useProjectStore } from "../store/projectStore";

export default function SceneSync() {
  const viewerReady = useProjectStore((state) => state.viewerReady);
  const models = useProjectStore((state) => state.models);
  const geometries = useProjectStore((state) => state.geometries);
  const selectedId = useProjectStore((state) => state.selectedId);

  useEffect(() => {
    if (!viewerReady) return;
    const viewer = getViewer();
    if (!viewer) return;

    syncModels(viewer, models, selectedId);
    syncGeometries(viewer, geometries, selectedId);
  }, [viewerReady, models, geometries, selectedId]);

  return null;
}
