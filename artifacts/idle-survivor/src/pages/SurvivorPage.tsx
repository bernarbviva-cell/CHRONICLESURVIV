import { useGame } from "@/game/store";
import { computeTickChance, computeDropChance, formatNumber } from "@/game/engine";
import { SKILLS } from "@/game/data";

export default function SurvivorPage() {
  const { state, dispatch } = useGame();

  const tickChance = computeTickChance(state);
  const dropChance = computeDropChance(state);
  const nextRegionLevel = (state.currentRegionIdx + 1) * 1000;
  const regionsData = [
    { name: "The Ruins", icon: "🏚️" },
    { name: "Ashfields", icon: "🔥" },
    { name: "The Blight", icon: "☢️" },
    { name: "Frozen Reaches", icon: "❄️" },
    { name: "The Storm Belt", icon: "⚡" },
    { name: "The Abyss", icon: "🕳️" },
    { name: "The Canopy", icon: "🌿" },
    { name: "The Void Shore", icon: "🌊" },
    { name: "Skybreaker Peak", icon: "🏔️" },
    { name: "The End", icon: "🌑" },
  ];
  const currentRegion = regionsData[state.currentRegionIdx];

  const equipSlots = ["head", "body", "weapon", "accessory"] as const;
  const slotIcons: Record<string, string> = { head: "🪖", body: "🧥", weapon: "🗡️", accessory: "💍" };

  const levelPct = state.currentRegionIdx < 9
    ? ((state.level % 1000) / 1000) * 100
    : 100;

  return (
    <div className="p-4 space-y-4 pb-6">
      {/* Header */}
      <div className="text-center pt-2">
        <h1 className="text-2xl font-bold text-amber-400 tracking-wide">AFTER THE END</h1>
        <p className="text-xs text-gray-500 mt-0.5">Survive. Grow. Endure.</p>
      </div>

      {/* Active Event */}
      {state.activeEvent && (
        <div className="bg-yellow-950 border border-yellow-700 rounded-xl p-3 flex items-center gap-3 animate-pulse">
          <span className="text-2xl">{state.activeEvent.icon}</span>
          <div className="flex-1">
            <p className="font-bold text-yellow-300 text-sm">{state.activeEvent.title}</p>
            <p className="text-xs text-yellow-200/70">{state.activeEvent.description}</p>
            <p className="text-xs text-yellow-400 mt-1">
              Rewards: {state.activeEvent.rewards.tickets ? `+${state.activeEvent.rewards.tickets} tickets` : ""}
              {state.activeEvent.rewards.gold ? ` +${state.activeEvent.rewards.gold} gold` : ""}
              {state.activeEvent.rewards.levels ? ` +${state.activeEvent.rewards.levels} levels` : ""}
            </p>
          </div>
          <button
            onClick={() => dispatch({ type: "CLAIM_EVENT" })}
            className="bg-yellow-500 hover:bg-yellow-400 text-yellow-950 font-bold text-xs px-3 py-2 rounded-lg"
          >
            CLAIM
          </button>
        </div>
      )}

      {/* Level card */}
      <div className="bg-gray-900 border border-gray-700 rounded-2xl p-4">
        <div className="flex items-center justify-between mb-2">
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-widest">Survivor Level</p>
            <p className="text-4xl font-black text-white">{formatNumber(state.level)}</p>
          </div>
          <div className="text-right">
            <span className="text-2xl">{currentRegion.icon}</span>
            <p className="text-xs text-gray-400">{currentRegion.name}</p>
          </div>
        </div>

        {state.currentRegionIdx < 9 && (
          <>
            <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden mb-1">
              <div
                className="h-full bg-gradient-to-r from-amber-600 to-amber-400 rounded-full transition-all duration-300"
                style={{ width: `${levelPct}%` }}
              />
            </div>
            <p className="text-xs text-gray-500 text-right">{state.level % 1000} / 1000 → Next Region</p>
          </>
        )}

        <div className="grid grid-cols-3 gap-2 mt-3">
          <div className="bg-gray-800 rounded-lg p-2 text-center">
            <p className="text-xs text-gray-500">Tick Rate</p>
            <p className="text-sm font-bold text-green-400">{(tickChance * 100).toFixed(3)}%</p>
          </div>
          <div className="bg-gray-800 rounded-lg p-2 text-center">
            <p className="text-xs text-gray-500">Drop Rate</p>
            <p className="text-sm font-bold text-blue-400">{(dropChance * 100).toFixed(1)}%</p>
          </div>
          <div className="bg-gray-800 rounded-lg p-2 text-center">
            <p className="text-xs text-gray-500">Prestige</p>
            <p className="text-sm font-bold text-purple-400">#{state.prestige}</p>
          </div>
        </div>
      </div>

      {/* Resources */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-gray-900 border border-gray-700 rounded-xl p-3 flex items-center gap-3">
          <span className="text-2xl">🎟️</span>
          <div>
            <p className="text-xs text-gray-500">Tickets</p>
            <p className="text-xl font-bold text-amber-400">{formatNumber(state.tickets)}</p>
          </div>
        </div>
        <div className="bg-gray-900 border border-gray-700 rounded-xl p-3 flex items-center gap-3">
          <span className="text-2xl">💰</span>
          <div>
            <p className="text-xs text-gray-500">Gold</p>
            <p className="text-xl font-bold text-yellow-400">{formatNumber(state.gold)}</p>
          </div>
        </div>
      </div>

      {/* Equipment */}
      <div className="bg-gray-900 border border-gray-700 rounded-2xl p-4">
        <p className="text-xs text-gray-500 uppercase tracking-widest mb-3">Equipment</p>
        <div className="grid grid-cols-2 gap-2">
          {equipSlots.map((slot) => {
            const eq = state.equipment[slot];
            return (
              <div key={slot} className={`rounded-lg p-2 border ${eq ? "bg-gray-800 border-gray-600" : "bg-gray-850 border-gray-700 opacity-50"}`}>
                <div className="flex items-center gap-1.5">
                  <span className="text-sm">{slotIcons[slot]}</span>
                  <div className="min-w-0">
                    <p className="text-xs text-gray-500 capitalize">{slot}</p>
                    {eq ? (
                      <p className={`text-xs font-medium truncate ${
                        eq.rarity === "legendary" ? "text-yellow-400" :
                        eq.rarity === "epic" ? "text-purple-400" :
                        eq.rarity === "rare" ? "text-blue-400" :
                        eq.rarity === "uncommon" ? "text-green-400" : "text-gray-300"
                      }`}>{eq.name}</p>
                    ) : (
                      <p className="text-xs text-gray-600">Empty</p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Inventory */}
      {state.inventory.length > 0 && (
        <div className="bg-gray-900 border border-gray-700 rounded-2xl p-4">
          <p className="text-xs text-gray-500 uppercase tracking-widest mb-3">Inventory ({state.inventory.length})</p>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {state.inventory.map((item, i) => (
              <div key={i} className="flex items-center gap-2 bg-gray-800 rounded-lg p-2">
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium truncate ${
                    item.rarity === "legendary" ? "text-yellow-400" :
                    item.rarity === "epic" ? "text-purple-400" :
                    item.rarity === "rare" ? "text-blue-400" :
                    item.rarity === "uncommon" ? "text-green-400" : "text-gray-300"
                  }`}>{item.name}</p>
                  <p className="text-xs text-gray-500">{item.description}</p>
                </div>
                {item.type === "equipment" && (
                  <button
                    onClick={() => dispatch({ type: "EQUIP_ITEM", item })}
                    className="text-xs bg-blue-700 hover:bg-blue-600 px-2 py-1 rounded shrink-0"
                  >
                    Equip
                  </button>
                )}
                {item.type === "level_up" && (
                  <button
                    onClick={() => dispatch({ type: "USE_LEVEL_ITEM", item })}
                    className="text-xs bg-amber-700 hover:bg-amber-600 px-2 py-1 rounded shrink-0"
                  >
                    Use
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Skills */}
      {state.unlockedSkillIds.length > 0 && (
        <div className="bg-gray-900 border border-gray-700 rounded-2xl p-4">
          <p className="text-xs text-gray-500 uppercase tracking-widest mb-3">Active Skills ({state.unlockedSkillIds.length})</p>
          <div className="grid grid-cols-2 gap-2">
            {state.unlockedSkillIds.map((sid) => {
              const skill = SKILLS.find((s) => s.id === sid);
              if (!skill) return null;
              return (
                <div key={sid} className="bg-gray-800 rounded-lg p-2 flex items-start gap-2">
                  <span className="text-lg">{skill.icon}</span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-gray-200 truncate">{skill.name}</p>
                    <p className="text-xs text-gray-500 leading-tight">{skill.description.split(".")[0]}.</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Recent log */}
      <div className="bg-gray-900 border border-gray-700 rounded-2xl p-4">
        <p className="text-xs text-gray-500 uppercase tracking-widest mb-3">Activity Log</p>
        {state.recentLog.length === 0 ? (
          <p className="text-xs text-gray-600 text-center py-2">Waiting for something to happen...</p>
        ) : (
          <div className="space-y-1">
            {state.recentLog.slice(0, 10).map((log, i) => (
              <p key={i} className={`text-xs ${i === 0 ? "text-gray-300" : "text-gray-600"}`}>{log}</p>
            ))}
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="bg-gray-900 border border-gray-700 rounded-2xl p-4">
        <p className="text-xs text-gray-500 uppercase tracking-widest mb-3">Lifetime Stats</p>
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-gray-800 rounded-lg p-2">
            <p className="text-xs text-gray-500">Total Levels</p>
            <p className="text-sm font-bold">{formatNumber(state.totalLevelGained)}</p>
          </div>
          <div className="bg-gray-800 rounded-lg p-2">
            <p className="text-xs text-gray-500">Total Summons</p>
            <p className="text-sm font-bold">{formatNumber(state.totalGachaPulls)}</p>
          </div>
          <div className="bg-gray-800 rounded-lg p-2">
            <p className="text-xs text-gray-500">Allies</p>
            <p className="text-sm font-bold">{Object.keys(state.ownedNpcs).length}</p>
          </div>
          <div className="bg-gray-800 rounded-lg p-2">
            <p className="text-xs text-gray-500">Multiplier</p>
            <p className="text-sm font-bold text-purple-400">x{state.prestigeBonus.multiplier.toFixed(2)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
