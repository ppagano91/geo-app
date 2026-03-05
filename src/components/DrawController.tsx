import { useEffect } from 'react'
import {
  destroyDrawHandlers,
  setActiveDrawMode,
  setupDrawHandlers,
} from '../scene/drawManager'
import { getViewer } from '../scene/viewer'
import { useProjectStore } from '../store/projectStore'

export default function DrawController() {
  const viewerReady = useProjectStore((state) => state.viewerReady)
  const drawMode = useProjectStore((state) => state.drawMode)
  const volumeHeight = useProjectStore((state) => state.volumeHeight)
  const addPoint = useProjectStore((state) => state.addPoint)
  const addLine = useProjectStore((state) => state.addLine)
  const addVolume = useProjectStore((state) => state.addVolume)
  const setDrawMode = useProjectStore((state) => state.setDrawMode)

  useEffect(() => {
    if (!viewerReady) return
    const viewer = getViewer()
    if (!viewer) return

    setupDrawHandlers(viewer, {
      onPoint: (position) => addPoint(position),
      onLine: (positions) => addLine(positions),
      onVolume: (positions, height) => addVolume(positions, height),
      onFinish: () => setDrawMode('none'),
    })

    return () => {
      destroyDrawHandlers()
    }
  }, [viewerReady, addPoint, addLine, addVolume, setDrawMode])

  useEffect(() => {
    if (!viewerReady) return
    setActiveDrawMode(drawMode, volumeHeight)
  }, [viewerReady, drawMode, volumeHeight])

  return null
}
