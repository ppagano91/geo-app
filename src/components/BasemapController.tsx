import { useEffect } from "react";

import { setBasemap } from "../scene/basemapManager";
import { useProjectStore } from "../store/projectStore";
import { useUiStore } from "../store/uiStore";

export default function BasemapController() {
  const viewerReady = useProjectStore((state) => state.viewerReady);
  const basemapType = useUiStore((state) => state.basemapType);

  useEffect(() => {
    if (!viewerReady) return;
    setBasemap(basemapType);
  }, [viewerReady, basemapType]);

  return null;
}
