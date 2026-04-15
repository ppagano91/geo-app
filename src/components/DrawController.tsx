import { useEffect } from "react";

import {
  destroyDrawHandlers,
  setupDrawHandlers,
  updateDrawOptions,
} from "../scene/drawManager";
import {
  destroySelectionHandlers,
  setupSelectionHandlers,
} from "../scene/entityManager";
import { getViewer } from "../scene/viewer";
import { useProjectStore } from "../store/projectStore";
import { useUiStore } from "../store/uiStore";

export default function DrawController() {
  const viewerReady = useProjectStore((state) => state.viewerReady);
  const drawMode = useProjectStore((state) => state.drawMode);
  const polygonExtrudedHeight = useProjectStore(
    (state) => state.polygonExtrudedHeight,
  );
  const geometries = useProjectStore((state) => state.geometries);
  const layers = useProjectStore((state) => state.layers);
  const activeLayerId = useProjectStore((state) => state.activeLayerId);
  const addGeometry = useProjectStore((state) => state.addGeometry);
  const setDrawMode = useProjectStore((state) => state.setDrawMode);
  const snapEnabled = useUiStore((state) => state.snapEnabled);
  const snapThresholdPx = useUiStore((state) => state.snapThresholdPx);
  const snapScope = useUiStore((state) => state.snapScope);

  useEffect(() => {
    updateDrawOptions({
      snapEnabled,
      snapThresholdPx,
      snapScope,
      geometries,
      layers,
      activeLayerId,
    });
  }, [
    snapEnabled,
    snapThresholdPx,
    snapScope,
    geometries,
    layers,
    activeLayerId,
  ]);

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
  }, [
    viewerReady,
    drawMode,
    polygonExtrudedHeight,
    addGeometry,
    setDrawMode,
    snapEnabled,
    snapThresholdPx,
    snapScope,
  ]);

  return null;
}
