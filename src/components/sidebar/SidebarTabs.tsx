export type SidebarTabId = "layers" | "precision" | "project";

const TABS: Array<{ id: SidebarTabId; label: string }> = [
  { id: "layers", label: "Capas" },
  { id: "precision", label: "Precision" },
  { id: "project", label: "Proyecto / Escena" },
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
          {tab.label}
        </button>
      ))}
    </div>
  );
}
