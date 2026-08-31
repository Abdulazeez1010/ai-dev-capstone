"use client"

import { useState } from "react";

const TAB_IDS = ["tab-1", "tab-2", "tab-3"];

function Tab() {
  const [activeTab, setActiveTab] = useState("tab-1");

  function handleKeyDown(e: React.KeyboardEvent, currentId: string) {
    const currentIndex = TAB_IDS.indexOf(currentId);
    let nextIndex: number | null = null;

    if (e.key === "ArrowRight") {
      nextIndex = (currentIndex + 1) % TAB_IDS.length;
    } else if (e.key === "ArrowLeft") {
      nextIndex = (currentIndex - 1 + TAB_IDS.length) % TAB_IDS.length;
    }

    if (nextIndex !== null) {
      setActiveTab(TAB_IDS[nextIndex]);
      document.getElementById(TAB_IDS[nextIndex])?.focus();
    }
  }

  const tabs = [
    { id: "tab-1", panelId: "tabpanel-1", label: "Developers" },
    { id: "tab-2", panelId: "tabpanel-2", label: "Designers" },
    { id: "tab-3", panelId: "tabpanel-3", label: "Data Analysts" },
  ];

  return (
    <>
      <h2 id="tablist-1">Team</h2>
      <div role="tablist" aria-labelledby="tablist-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            id={t.id}
            type="button"
            role="tab"
            aria-selected={activeTab === t.id}
            aria-controls={t.panelId}
            tabIndex={activeTab === t.id ? 0 : -1}
            onClick={() => setActiveTab(t.id)}
            onKeyDown={(e) => handleKeyDown(e, t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div id="tabpanel-1" role="tabpanel" aria-labelledby="tab-1" hidden={activeTab !== "tab-1"}>
        The developers are: <ul><li>AA</li><li>AB</li><li>AC</li><li>AD</li></ul>
      </div>
      <div id="tabpanel-2" role="tabpanel" aria-labelledby="tab-2" hidden={activeTab !== "tab-2"}>
        The designers are: <ul><li>BA</li><li>BB</li><li>BC</li><li>BD</li></ul>
      </div>
      <div id="tabpanel-3" role="tabpanel" aria-labelledby="tab-3" hidden={activeTab !== "tab-3"}>
        The data analysts are: <ul><li>CA</li><li>CB</li><li>CC</li><li>CD</li></ul>
      </div>
    </>
  );
}

export default Tab;