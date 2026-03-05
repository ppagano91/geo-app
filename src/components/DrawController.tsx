import { useEffect } from "react";

import { destroyDrawHandlers, setupDrawHandlers } from "../scene/drawManager";
import {
  destroySelectionHandlers,
  setupSelectionHandlers,
} from "../scene/entityManager";
import { getViewer } from "../scene/viewer";
import { useProjectStore } from "../store/projectStore";

export default function DrawController() {
  const viewerReady = useProjectStore((state) => state.viewerReady);
  const drawMode = useProjectStore((state) => state.drawMode);
  const polygonExtrudedHeight = useProjectStore(
    (state) => state.polygonExtrudedHeight,
  );
  const addGeometry = useProjectStore((state) => state.addGeometry);
  const setDrawMode = useProjectStore((state) => state.setDrawMode);

  useEffect(() => {
    if (!viewerReady) return;
    const viewer = getViewer();
    if (!viewer) return;

    setupSelectionHandlers(viewer);
    return () => {
      destroySelectionHandlers();
    };
  }, [viewerReady]);

  useEffect(() => {
    if (!viewerReady) return;
    const viewer = getViewer();
    if (!viewer) return;

    if (drawMode === "none") {
      destroyDrawHandlers();
      return;
    }

    setupDrawHandlers(
      viewer,
      drawMode,
      {
        onGeometry: (kind, positionsDegrees, style) =>
          addGeometry(kind, positionsDegrees, style),
        onFinish: () => setDrawMode("none"),
      },
      polygonExtrudedHeight,
    );

    return () => {
      destroyDrawHandlers();
    };
  }, [viewerReady, drawMode, polygonExtrudedHeight, addGeometry, setDrawMode]);

  return null;
}
