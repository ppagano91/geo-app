import './App.css'
import BasemapController from "./components/BasemapController";
import BasemapSelector from "./components/BasemapSelector";
import DrawController from "./components/DrawController";
import Inspector from "./components/Inspector";
import LayerPanel from "./components/LayerPanel";
import PrecisionPanel from "./components/PrecisionPanel";
import SceneSync from "./components/SceneSync";
import Toolbar from "./components/Toolbar";
import ViewerPanel from "./components/ViewerPanel";

function App() {
  return (
    <div className="app">
      <div className="viewer-area">
        <ViewerPanel />
        <SceneSync />
        <BasemapController />
        <DrawController />
      </div>
      <aside className="sidebar">
        <div className="panel">
          <h2>GeoApp MVP</h2>
          <p className="subtitle">
            Double click or Finish to complete lines/polygons. Use negative heights
            for subsurface.
          </p>
          <Toolbar />
          <BasemapSelector />
          <PrecisionPanel />
          <LayerPanel />
          <Inspector />
        </div>
      </aside>
    </div>
  )
}

export default App
