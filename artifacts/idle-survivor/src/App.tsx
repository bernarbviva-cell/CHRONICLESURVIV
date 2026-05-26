import { useState } from "react";
import { GameProvider } from "@/game/store";
import SurvivorPage from "@/pages/SurvivorPage";
import SummonPage from "@/pages/SummonPage";
import AlliesPage from "@/pages/AlliesPage";
import BattlePage from "@/pages/BattlePage";
import WorldPage from "@/pages/WorldPage";
import PrestigePage from "@/pages/PrestigePage";
import { useGame } from "@/game/store";

const TABS = [
  { id: "survivor", label: "Survivor", icon: "🧍" },
  { id: "summon", label: "Summon", icon: "🎰" },
  { id: "allies", label: "Allies", icon: "👥" },
  { id: "battle", label: "Battle", icon: "⚔️" },
  { id: "world", label: "World", icon: "🌍" },
  { id: "prestige", label: "Prestige", icon: "♾️" },
];

function BossIndicator() {
  const { state } = useGame();
  if (!state.activeBoss) return null;
  return (
    <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse border border-red-300" />
  );
}

function EventIndicator() {
  const { state } = useGame();
  if (!state.activeEvent) return null;
  return (
    <span className="absolute -top-1 -right-1 w-3 h-3 bg-yellow-400 rounded-full animate-pulse border border-yellow-200" />
  );
}

function AppContent() {
  const [activeTab, setActiveTab] = useState("survivor");
  const { state } = useGame();

  return (
    <div className="flex flex-col h-screen bg-gray-950 text-gray-100 max-w-md mx-auto relative overflow-hidden">
      <div className="flex-1 overflow-y-auto pb-16">
        {activeTab === "survivor" && <SurvivorPage />}
        {activeTab === "summon" && <SummonPage />}
        {activeTab === "allies" && <AlliesPage />}
        {activeTab === "battle" && <BattlePage />}
        {activeTab === "world" && <WorldPage />}
        {activeTab === "prestige" && <PrestigePage />}
      </div>
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-gray-900 border-t border-gray-700 flex z-50">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 flex flex-col items-center py-2 relative transition-colors ${
              activeTab === tab.id
                ? "text-amber-400"
                : "text-gray-500 hover:text-gray-300"
            }`}
          >
            <span className="text-lg relative">
              {tab.icon}
              {tab.id === "battle" && <BossIndicator />}
              {tab.id === "survivor" && <EventIndicator />}
            </span>
            <span className="text-[10px] mt-0.5">{tab.label}</span>
            {activeTab === tab.id && (
              <span className="absolute top-0 left-1/2 -translate-x-1/2 w-6 h-0.5 bg-amber-400 rounded-full" />
            )}
          </button>
        ))}
      </nav>
    </div>
  );
}

export default function App() {
  return (
    <GameProvider>
      <AppContent />
    </GameProvider>
  );
}
