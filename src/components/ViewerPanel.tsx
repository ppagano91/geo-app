import { useEffect, useRef } from 'react'
import { createViewer, destroyViewer } from '../scene/viewer'
import { useProjectStore } from '../store/projectStore'

export default function ViewerPanel() {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const setViewerReady = useProjectStore((state) => state.setViewerReady)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    createViewer(container)
    setViewerReady(true)

    return () => {
      destroyViewer()
      setViewerReady(false)
    }
  }, [setViewerReady])

  return <div className="viewer-container" ref={containerRef} />
}
