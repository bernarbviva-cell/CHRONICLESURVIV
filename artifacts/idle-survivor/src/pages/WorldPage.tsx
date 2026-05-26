import { useState } from "react";
import { useGame } from "@/game/store";
import { REGIONS, DUNGEONS, NPC_POOL } from "@/game/data";
import { getAvailableDungeons, formatNumber } from "@/game/engine";

export default function WorldPage() {
  const { state, dispatch } = useGame();
  const [selectedDungeon, setSelectedDungeon] = useState<string | null>(null);
  const [selectedAllies, setSelectedAllies] = useState<string[]>([]);

  const availableDungeons = getAvailableDungeons(state);
  const currentRegion = REGIONS[state.currentRegionIdx];

  const now = Date.now();
  const isRaiding = !!state.activeRaid;
  const raidTimeLeft = state.activeRaid ? Math.max(0, state.activeRaid.endTime - now) : 0;
  const raidDungeon = state.activeRaid ? DUNGEONS.find((d) => d.id === state.activeRaid?.dungeonId) : null;

  const freeAllies = Object.keys(state.ownedNpcs).filter(
    (id) => !state.activeRaid?.allyIds.includes(id)
  );

  function handleStartRaid() {
    const dungeon = DUNGEONS.find((d) => d.id === selectedDungeon);
    if (!dungeon || selectedAllies.length < dungeon.requiredAllies) return;
    dispatch({ type: "START_RAID", dungeonId: dungeon.id, allyIds: selectedAllies });
    setSelectedDungeon(null);
    setSelectedAllies([]);
  }

  function toggleAlly(id: string, required: number) {
    setSelectedAllies((prev) => {
      if (prev.includes(id)) return prev.filter((a) => a !== id);
      if (prev.length >= required) return [...prev.slice(1), id];
      return [...prev, id];
    });
  }

  const formatTime = (ms: number) => {
    const s = Math.floor(ms / 1000);
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return m > 0 ? `${m}m ${rem}s` : `${rem}s`;
  };

  return (
    <div className="p-4 space-y-4">
      <div className="text-center pt-2">
        <h1 className="text-2xl font-bold text-amber-400">World</h1>
        <p className="text-xs text-gray-500">Explore. Raid. Survive.</p>
      </div>

      {/* Current region */}
      <div className={`bg-gradient-to-br ${currentRegion.bgColor} border border-gray-600 rounded-2xl p-4`}>
        <div className="flex items-center gap-3">
          <span className="text-4xl">{currentRegion.icon}</span>
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-widest">{currentRegion.biome}</p>
            <h2 className="text-xl font-black text-white">{currentRegion.name}</h2>
            <p className="text-xs text-gray-400 mt-0.5">{currentRegion.description}</p>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center gap-1">
            {Array.from({ length: 10 }).map((_, i) => (
              <div
                key={i}
                className={`w-3 h-3 rounded-sm ${i < currentRegion.dangerLevel ? "bg-red-500" : "bg-gray-700"}`}
              />
            ))}
            <p className="text-xs text-gray-400 ml-1">Danger</p>
          </div>
          <p className="text-xs text-gray-400">
            Region {state.currentRegionIdx + 1} / 10
          </p>
        </div>
      </div>

      {/* Region progression */}
      <div className="bg-gray-900 border border-gray-700 rounded-2xl p-4">
        <p className="text-xs text-gray-500 uppercase tracking-widest mb-3">Region Map</p>
        <div className="flex gap-1 overflow-x-auto pb-1">
          {REGIONS.map((region, idx) => {
            const unlocked = state.currentRegionIdx >= idx;
            const active = state.currentRegionIdx === idx;
            return (
              <div
                key={region.id}
                className={`shrink-0 flex flex-col items-center gap-1 p-2 rounded-lg border ${
                  active ? "border-amber-600 bg-amber-950/50" :
                  unlocked ? "border-gray-600 bg-gray-800" :
                  "border-gray-800 bg-gray-900 opacity-40"
                }`}
              >
                <span className="text-xl">{region.icon}</span>
                <p className="text-xs text-center text-gray-300" style={{ fontSize: "10px" }}>
                  {region.name.split(" ")[region.name.split(" ").length - 1]}
                </p>
                {!unlocked && (
                  <p className="text-xs text-gray-600" style={{ fontSize: "9px" }}>
                    Lv.{region.unlockLevel}
                  </p>
                )}
              </div>
            );
          })}
        </div>
        {state.currentRegionIdx < 9 && (
          <p className="text-xs text-gray-500 mt-2 text-center">
            Next region unlocks at Lv.{(state.currentRegionIdx + 1) * 1000}
          </p>
        )}
      </div>

      {/* Active raid */}
      {isRaiding && raidDungeon && (
        <div className="bg-blue-950 border border-blue-800 rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xl animate-pulse">⚔️</span>
            <p className="font-bold text-blue-300">Raid in Progress</p>
          </div>
          <p className="text-sm text-white font-bold">{raidDungeon.name}</p>
          <p className="text-xs text-gray-400 mb-3">{raidDungeon.description}</p>
          <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden mb-2">
            <div
              className="h-full bg-blue-500 rounded-full transition-all"
              style={{
                width: `${Math.max(0, 100 - (raidTimeLeft / raidDungeon.duration) * 100)}%`
              }}
            />
          </div>
          <p className="text-xs text-blue-400 text-right">
            {raidTimeLeft <= 0 ? "Complete!" : `${formatTime(raidTimeLeft)} remaining`}
          </p>
          <div className="mt-2 flex gap-1 flex-wrap">
            {state.activeRaid!.allyIds.map((id) => {
              const tmpl = NPC_POOL.find((n) => n.id === id);
              return tmpl ? (
                <span key={id} className="text-xs bg-blue-900 text-blue-300 px-2 py-0.5 rounded-full">
                  {tmpl.name.split(" ")[0]}
                </span>
              ) : null;
            })}
          </div>
          {raidTimeLeft <= 0 && (
            <button
              onClick={() => dispatch({ type: "COLLECT_RAID" })}
              className="mt-3 w-full bg-blue-600 hover:bg-blue-500 text-white rounded-xl py-2 font-bold text-sm"
            >
              Collect Rewards
            </button>
          )}
        </div>
      )}

      {/* Last raid result */}
      {state.lastRaidResult && !isRaiding && (
        <div className="bg-green-950 border border-green-800 rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-bold text-green-300">Raid Complete!</p>
              <p className="text-xs text-gray-400">
                +{state.lastRaidResult.gold} gold · +{state.lastRaidResult.tickets} tickets
              </p>
            </div>
            <button
              onClick={() => dispatch({ type: "COLLECT_RAID" })}
              className="bg-green-600 hover:bg-green-500 text-white rounded-lg px-3 py-2 text-sm font-bold"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Dungeons */}
      <div className="bg-gray-900 border border-gray-700 rounded-2xl p-4">
        <p className="text-xs text-gray-500 uppercase tracking-widest mb-3">Available Dungeons</p>
        {availableDungeons.length === 0 ? (
          <p className="text-center text-gray-600 text-sm py-4">No dungeons available yet. Keep leveling!</p>
        ) : (
          <div className="space-y-2">
            {availableDungeons.map((dungeon) => {
              const region = REGIONS.find((r) => r.id === dungeon.regionId);
              const isSelected = selectedDungeon === dungeon.id;
              return (
                <div key={dungeon.id}>
                  <button
                    onClick={() => {
                      setSelectedDungeon(isSelected ? null : dungeon.id);
                      setSelectedAllies([]);
                    }}
                    disabled={isRaiding}
                    className={`w-full text-left rounded-xl border p-3 transition-colors ${
                      isSelected
                        ? "bg-blue-950 border-blue-700"
                        : isRaiding
                        ? "bg-gray-900 border-gray-800 opacity-50"
                        : "bg-gray-800 border-gray-700 hover:border-gray-500"
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm">{region?.icon}</span>
                          <p className="text-sm font-bold text-white">{dungeon.name}</p>
                        </div>
                        <p className="text-xs text-gray-400 mt-0.5">{dungeon.description}</p>
                        <div className="flex gap-3 mt-1">
                          <span className="text-xs text-yellow-400">+{dungeon.rewards.gold} gold</span>
                          <span className="text-xs text-amber-400">+{dungeon.rewards.tickets} tickets</span>
                          <span className="text-xs text-gray-500">{formatTime(dungeon.duration)}</span>
                          <span className="text-xs text-blue-400">{dungeon.requiredAllies} allies</span>
                        </div>
                      </div>
                    </div>
                  </button>

                  {/* Ally selection */}
                  {isSelected && (
                    <div className="mt-2 bg-gray-800 border border-gray-600 rounded-xl p-3">
                      <p className="text-xs text-gray-400 mb-2">
                        Select {dungeon.requiredAllies} allies ({selectedAllies.length}/{dungeon.requiredAllies})
                      </p>
                      {freeAllies.length === 0 ? (
                        <p className="text-xs text-gray-500">No free allies available</p>
                      ) : (
                        <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto">
                          {freeAllies.map((id) => {
                            const tmpl = NPC_POOL.find((n) => n.id === id);
                            const npc = state.ownedNpcs[id];
                            const isChosen = selectedAllies.includes(id);
                            return (
                              <button
                                key={id}
                                onClick={() => toggleAlly(id, dungeon.requiredAllies)}
                                className={`text-xs px-2 py-1 rounded-lg border transition-colors ${
                                  isChosen
                                    ? "bg-blue-700 border-blue-500 text-white"
                                    : "bg-gray-700 border-gray-600 text-gray-300"
                                }`}
                              >
                                {tmpl?.name.split(" ")[0]} Lv.{npc?.level}
                              </button>
                            );
                          })}
                        </div>
                      )}
                      <button
                        onClick={handleStartRaid}
                        disabled={selectedAllies.length < dungeon.requiredAllies}
                        className="mt-3 w-full bg-blue-700 hover:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-lg py-2 text-sm font-bold"
                      >
                        Send on Raid
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
