import { useGame } from "@/game/store";
import { computePlayerStats, formatNumber } from "@/game/engine";
import { SKILLS } from "@/game/data";

export default function PrestigePage() {
  const { state, dispatch } = useGame();

  const canPrestige = state.level >= 100;
  const nextMult = 1 + (state.prestige + 1) * 0.25;
  const nextTickBonus = (state.prestige + 1) * 0.002;

  const playerStats = computePlayerStats(state);

  const prestigePerks = [
    { prestige: 1, label: "x1.25 Stats Multiplier", earned: state.prestige >= 1 },
    { prestige: 2, label: "x1.50 Stats Multiplier", earned: state.prestige >= 2 },
    { prestige: 3, label: "Free Leather Vest on start", earned: state.prestige >= 3 },
    { prestige: 5, label: "Free Spiked Bat on start", earned: state.prestige >= 5 },
    { prestige: 10, label: "Free Combat Armor on start", earned: state.prestige >= 10 },
    { prestige: 15, label: "x4.75 Stats Multiplier", earned: state.prestige >= 15 },
    { prestige: 20, label: "x6.0 Stats Multiplier", earned: state.prestige >= 20 },
  ];

  return (
    <div className="p-4 space-y-4">
      <div className="text-center pt-2">
        <h1 className="text-2xl font-bold text-purple-400">Prestige</h1>
        <p className="text-xs text-gray-500">Reset your progress. Gain permanent power.</p>
      </div>

      {/* Current prestige */}
      <div className="bg-gradient-to-br from-purple-950 to-gray-900 border border-purple-800/50 rounded-2xl p-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-xs text-purple-400/70 uppercase tracking-widest">Prestige Count</p>
            <p className="text-5xl font-black text-purple-400">#{state.prestige}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-500">Current Multiplier</p>
            <p className="text-2xl font-black text-purple-300">x{state.prestigeBonus.multiplier.toFixed(2)}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-gray-900/50 rounded-xl p-3">
            <p className="text-xs text-gray-500">Tick Bonus</p>
            <p className="text-lg font-black text-green-400">+{(state.prestigeBonus.tickBonus * 100).toFixed(1)}%</p>
          </div>
          <div className="bg-gray-900/50 rounded-xl p-3">
            <p className="text-xs text-gray-500">Start Gold</p>
            <p className="text-lg font-black text-yellow-400">{formatNumber(state.prestigeBonus.startingGold)}</p>
          </div>
          <div className="bg-gray-900/50 rounded-xl p-3">
            <p className="text-xs text-gray-500">Start Tickets</p>
            <p className="text-lg font-black text-amber-400">{state.prestigeBonus.startingTickets}</p>
          </div>
          <div className="bg-gray-900/50 rounded-xl p-3">
            <p className="text-xs text-gray-500">Skills Active</p>
            <p className="text-lg font-black text-blue-400">{state.unlockedSkillIds.length}</p>
          </div>
        </div>
      </div>

      {/* Current stats */}
      <div className="bg-gray-900 border border-gray-700 rounded-2xl p-4">
        <p className="text-xs text-gray-500 uppercase tracking-widest mb-3">Current Stats (Lv.{formatNumber(state.level)})</p>
        <div className="grid grid-cols-4 gap-2">
          <div className="bg-red-950/50 rounded-lg p-2 text-center">
            <p className="text-xs text-red-400">ATK</p>
            <p className="text-sm font-black">{formatNumber(playerStats.atk)}</p>
          </div>
          <div className="bg-blue-950/50 rounded-lg p-2 text-center">
            <p className="text-xs text-blue-400">DEF</p>
            <p className="text-sm font-black">{formatNumber(playerStats.def)}</p>
          </div>
          <div className="bg-green-950/50 rounded-lg p-2 text-center">
            <p className="text-xs text-green-400">SPD</p>
            <p className="text-sm font-black">{formatNumber(playerStats.spd)}</p>
          </div>
          <div className="bg-purple-950/50 rounded-lg p-2 text-center">
            <p className="text-xs text-purple-400">HP</p>
            <p className="text-sm font-black">{formatNumber(playerStats.hp)}</p>
          </div>
        </div>
      </div>

      {/* Prestige button */}
      <div className={`rounded-2xl border p-4 ${canPrestige ? "bg-purple-950 border-purple-700" : "bg-gray-900 border-gray-700 opacity-60"}`}>
        <div className="flex items-start gap-3 mb-4">
          <span className="text-3xl">♾️</span>
          <div>
            <h3 className="text-lg font-black text-white">Rebirth</h3>
            <p className="text-xs text-gray-400">Reset to Level 1, but permanently stronger.</p>
            {!canPrestige && (
              <p className="text-xs text-red-400 mt-1">Requires Level 100 to prestige.</p>
            )}
          </div>
        </div>

        {canPrestige && (
          <div className="bg-gray-900/50 rounded-xl p-3 mb-4 space-y-1">
            <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">After Prestige #{state.prestige + 1}</p>
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Stats Multiplier</span>
              <span className="text-purple-300 font-bold">x{nextMult.toFixed(2)} <span className="text-gray-500 text-xs">(+25%)</span></span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Tick Bonus</span>
              <span className="text-green-300 font-bold">+{(nextTickBonus * 100).toFixed(1)}%</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Start Gold</span>
              <span className="text-yellow-300 font-bold">{formatNumber(100 * (state.prestige + 1))}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Start Tickets</span>
              <span className="text-amber-300 font-bold">{5 + (state.prestige + 1) * 2}</span>
            </div>
          </div>
        )}

        <div className="bg-gray-800/50 rounded-xl p-3 mb-4">
          <p className="text-xs text-gray-500 mb-1">What carries over:</p>
          <p className="text-xs text-green-400">✓ Allies & NPCs</p>
          <p className="text-xs text-green-400">✓ Boss Ally pool</p>
          <p className="text-xs text-green-400">✓ Lifetime stats</p>
          <p className="text-xs text-gray-500 mt-1">What resets:</p>
          <p className="text-xs text-red-400">✗ Level</p>
          <p className="text-xs text-red-400">✗ Skills (re-unlocked as you level)</p>
          <p className="text-xs text-red-400">✗ Equipment & Inventory</p>
          <p className="text-xs text-red-400">✗ Gold</p>
        </div>

        <button
          onClick={() => {
            if (!canPrestige) return;
            if (confirm(`Prestige #${state.prestige + 1}? This resets your level but grants permanent power.`)) {
              dispatch({ type: "PRESTIGE" });
            }
          }}
          disabled={!canPrestige}
          className="w-full bg-gradient-to-r from-purple-700 to-purple-600 hover:from-purple-600 hover:to-purple-500 disabled:from-gray-700 disabled:to-gray-700 disabled:cursor-not-allowed text-white rounded-xl py-3 font-black text-lg transition-all"
        >
          {canPrestige ? `⚡ Prestige (Lv.${formatNumber(state.level)})` : `⚡ Need Lv.100 (${state.level}/100)`}
        </button>
      </div>

      {/* Prestige perks */}
      <div className="bg-gray-900 border border-gray-700 rounded-2xl p-4">
        <p className="text-xs text-gray-500 uppercase tracking-widest mb-3">Prestige Perks</p>
        <div className="space-y-2">
          {prestigePerks.map((perk) => (
            <div
              key={perk.prestige}
              className={`flex items-center gap-3 p-2 rounded-lg ${
                perk.earned ? "bg-purple-950/50" : "bg-gray-800/50"
              }`}
            >
              <span className={`text-lg ${perk.earned ? "opacity-100" : "opacity-30"}`}>
                {perk.earned ? "✅" : "🔒"}
              </span>
              <div className="flex-1">
                <p className={`text-sm ${perk.earned ? "text-white" : "text-gray-500"}`}>{perk.label}</p>
                <p className={`text-xs ${perk.earned ? "text-purple-400" : "text-gray-600"}`}>
                  Prestige #{perk.prestige}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Lifetime stats */}
      <div className="bg-gray-900 border border-gray-700 rounded-2xl p-4">
        <p className="text-xs text-gray-500 uppercase tracking-widest mb-3">Lifetime Stats</p>
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-gray-800 rounded-lg p-3">
            <p className="text-xs text-gray-500">Total Levels Gained</p>
            <p className="text-lg font-black text-amber-400">{formatNumber(state.totalLevelGained)}</p>
          </div>
          <div className="bg-gray-800 rounded-lg p-3">
            <p className="text-xs text-gray-500">Total Gacha Pulls</p>
            <p className="text-lg font-black text-purple-400">{formatNumber(state.totalGachaPulls)}</p>
          </div>
          <div className="bg-gray-800 rounded-lg p-3">
            <p className="text-xs text-gray-500">Allies Discovered</p>
            <p className="text-lg font-black text-blue-400">{Object.keys(state.ownedNpcs).length}</p>
          </div>
          <div className="bg-gray-800 rounded-lg p-3">
            <p className="text-xs text-gray-500">Boss Allies</p>
            <p className="text-lg font-black text-red-400">{state.bossAllyIds.length}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
