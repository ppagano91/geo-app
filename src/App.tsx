import './App.css'
import DrawController from "./components/DrawController";
import MapToolbar from "./components/map-controls/MapToolbar";
import SceneSync from "./components/SceneSync";
import Sidebar from "./components/sidebar/Sidebar";
import ViewerPanel from "./components/ViewerPanel";

function App() {
  return (
    <div className="app">
      <div className="viewer-area">
        <ViewerPanel />
        <SceneSync />
        <DrawController />
        <MapToolbar />
      </div>
      <aside className="sidebar">
        <Sidebar />
      </aside>
    </div>
  )
}

export default App
