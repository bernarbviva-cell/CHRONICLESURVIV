import { useState, useEffect } from "react";
import { useGame } from "@/game/store";
import { REGIONS, DUNGEONS, NPC_POOL } from "@/game/data";
import { getAvailableDungeons, formatNumber, computeRaidDuration } from "@/game/engine";

export default function WorldPage() {
  const { state } = useGame();
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, []);

  const availableDungeons = getAvailableDungeons(state);
  const currentRegion = REGIONS[state.currentRegionIdx];
  const allyCount = Object.keys(state.ownedNpcs).length;

  const isRaiding = !!state.activeRaid;
  const raidTimeLeft = state.activeRaid ? Math.max(0, state.activeRaid.endTime - now) : 0;
  const raidDungeon = state.activeRaid ? DUNGEONS.find((d) => d.id === state.activeRaid?.dungeonId) : null;
  const raidPct = raidDungeon && state.activeRaid
    ? Math.min(100, ((now - state.activeRaid.startTime) / (state.activeRaid.endTime - state.activeRaid.startTime)) * 100)
    : 0;

  const formatTime = (ms: number) => {
    const s = Math.floor(ms / 1000);
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return m > 0 ? `${m}m ${rem}s` : `${rem}s`;
  };

  const bestDungeon = availableDungeons
    .filter((d) => allyCount >= d.requiredAllies)
    .sort((a, b) => (b.rewards.gold + b.rewards.tickets * 50) - (a.rewards.gold + a.rewards.tickets * 50))[0];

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

      {/* Region map */}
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

      {/* AUTO-RAID STATUS */}
      <div className="bg-blue-950 border border-blue-800 rounded-2xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xl animate-pulse">⚔️</span>
          <div>
            <p className="font-bold text-blue-300">Auto-Raid</p>
            <p className="text-xs text-blue-400/70">Runs continuously with your allies</p>
          </div>
          <span className={`ml-auto text-xs font-bold px-2 py-0.5 rounded-full ${isRaiding ? "bg-green-700 text-green-200" : allyCount === 0 ? "bg-gray-700 text-gray-400" : "bg-blue-700 text-blue-200"}`}>
            {isRaiding ? "ACTIVE" : allyCount === 0 ? "NO ALLIES" : "SEARCHING"}
          </span>
        </div>

        {isRaiding && raidDungeon ? (
          <>
            <div className="flex items-center justify-between mb-1">
              <p className="text-sm font-bold text-white">{raidDungeon.name}</p>
              <p className="text-xs text-blue-400 font-mono">{formatTime(raidTimeLeft)}</p>
            </div>
            <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden mb-2">
              <div
                className="h-full bg-blue-500 rounded-full transition-all"
                style={{ width: `${raidPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex gap-1 flex-wrap">
                {state.activeRaid!.allyIds.map((id) => {
                  const tmpl = NPC_POOL.find((n) => n.id === id);
                  return tmpl ? (
                    <span key={id} className="text-xs bg-blue-900 text-blue-300 px-2 py-0.5 rounded-full">
                      {tmpl.name.split(" ")[0]}
                    </span>
                  ) : null;
                })}
              </div>
              <p className="text-xs text-yellow-400 shrink-0 ml-2">
                +{raidDungeon.rewards.gold}g +{raidDungeon.rewards.tickets}🎟️
              </p>
            </div>
          </>
        ) : allyCount === 0 ? (
          <div className="text-center py-3">
            <p className="text-sm text-gray-500">Summon allies to start auto-raiding</p>
            <p className="text-xs text-gray-600 mt-1">Go to Summon tab → pull for allies</p>
          </div>
        ) : availableDungeons.length === 0 ? (
          <div className="text-center py-3">
            <p className="text-sm text-gray-500">No dungeons unlocked yet</p>
            <p className="text-xs text-gray-600 mt-1">Reach higher levels to unlock dungeons</p>
          </div>
        ) : !bestDungeon ? (
          <div className="text-center py-3">
            <p className="text-sm text-gray-500">Need more allies for these dungeons</p>
            <p className="text-xs text-gray-600 mt-1">Summon more allies to qualify</p>
          </div>
        ) : (
          <div className="text-center py-2">
            <p className="text-xs text-blue-400 animate-pulse">Finding next dungeon...</p>
          </div>
        )}
      </div>

      {/* Dungeon list — informational */}
      <div className="bg-gray-900 border border-gray-700 rounded-2xl p-4">
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs text-gray-500 uppercase tracking-widest">Available Dungeons</p>
          <span className="text-xs text-blue-400 bg-blue-900/40 px-2 py-0.5 rounded-full">Auto-managed</span>
        </div>
        {availableDungeons.length === 0 ? (
          <p className="text-center text-gray-600 text-sm py-4">No dungeons available yet. Keep leveling!</p>
        ) : (
          <div className="space-y-2">
            {availableDungeons.map((dungeon) => {
              const region = REGIONS.find((r) => r.id === dungeon.regionId);
              const isActive = state.activeRaid?.dungeonId === dungeon.id;
              const dur = computeRaidDuration(state, dungeon.duration);
              const canRun = allyCount >= dungeon.requiredAllies;
              return (
                <div
                  key={dungeon.id}
                  className={`rounded-xl border p-3 ${
                    isActive ? "bg-blue-950 border-blue-700" :
                    canRun ? "bg-gray-800 border-gray-700" :
                    "bg-gray-900 border-gray-800 opacity-50"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm">{region?.icon}</span>
                        <p className="text-sm font-bold text-white">{dungeon.name}</p>
                        {isActive && (
                          <span className="text-xs bg-blue-700 text-blue-200 px-1.5 py-0.5 rounded-full">RUNNING</span>
                        )}
                        {!canRun && (
                          <span className="text-xs bg-gray-700 text-gray-400 px-1.5 py-0.5 rounded-full">
                            Need {dungeon.requiredAllies} allies
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-400 mt-0.5">{dungeon.description}</p>
                      <div className="flex gap-3 mt-1">
                        <span className="text-xs text-yellow-400">+{dungeon.rewards.gold} gold</span>
                        <span className="text-xs text-amber-400">+{dungeon.rewards.tickets} tickets</span>
                        <span className="text-xs text-gray-500">{formatTime(dur)}</span>
                        <span className="text-xs text-blue-400">{dungeon.requiredAllies} allies</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
