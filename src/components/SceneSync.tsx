import { useEffect } from 'react'
import { syncModels } from '../scene/modelManager'
import { syncDrawnEntities } from '../scene/drawManager'
import { getViewer } from '../scene/viewer'
import { useProjectStore } from '../store/projectStore'

export default function SceneSync() {
  const viewerReady = useProjectStore((state) => state.viewerReady)
  const models = useProjectStore((state) => state.models)
  const points = useProjectStore((state) => state.points)
  const lines = useProjectStore((state) => state.lines)
  const volumes = useProjectStore((state) => state.volumes)
  const selected = useProjectStore((state) => state.selected)

  useEffect(() => {
    if (!viewerReady) return
    const viewer = getViewer()
    if (!viewer) return

    syncModels(viewer, models, selected?.type === 'model' ? selected.id : null)
    syncDrawnEntities(viewer, points, lines, volumes, selected)
  }, [viewerReady, models, points, lines, volumes, selected])

  return null
}
