import type { ReactNode } from "react";
import { LayersIcon, PrecisionIcon, ProjectIcon } from "../ui/Icons";

export type SidebarTabId = "layers" | "precision" | "project";

const TABS: Array<{
  id: SidebarTabId;
  label: string;
  icon: ReactNode;
}> = [
  { id: "layers", label: "Capas", icon: <LayersIcon size={16} /> },
  { id: "precision", label: "Precision", icon: <PrecisionIcon size={16} /> },
  { id: "project", label: "Proyecto", icon: <ProjectIcon size={16} /> },
];

type SidebarTabsProps = {
  activeTab: SidebarTabId;
  onChange: (tab: SidebarTabId) => void;
};

export default function SidebarTabs({ activeTab, onChange }: SidebarTabsProps) {
  return (
    <div className="sidebar-tabs">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          className={`sidebar-tab ${activeTab === tab.id ? "active" : ""}`}
          onClick={() => onChange(tab.id)}
        >
          <span className="sidebar-tab-icon">{tab.icon}</span>
          {tab.label}
        </button>
      ))}
    </div>
  );
}
