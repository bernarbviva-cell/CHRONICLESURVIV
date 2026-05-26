import { useState } from "react";
import { useGame } from "@/game/store";
import { computePlayerStats, simulateBattle, formatNumber } from "@/game/engine";
import { NPC_POOL, RARITY_COLORS } from "@/game/data";

export default function BattlePage() {
  const { state, dispatch } = useGame();
  const [battleLog, setBattleLog] = useState<string[]>([]);
  const [showLog, setShowLog] = useState(false);

  const playerStats = computePlayerStats(state);
  const { activeBoss, lastBossResult } = state;

  function handleFight() {
    if (!activeBoss) return;
    const { rounds } = simulateBattle(state, activeBoss);
    setBattleLog(rounds);
    setShowLog(true);
    dispatch({ type: "FIGHT_BOSS" });
  }

  function handleDismiss() {
    dispatch({ type: "DISMISS_BOSS" });
    setShowLog(false);
    setBattleLog([]);
  }

  const bossHpPct = activeBoss ? (activeBoss.hp / activeBoss.maxHp) * 100 : 0;

  return (
    <div className="p-4 space-y-4">
      <div className="text-center pt-2">
        <h1 className="text-2xl font-bold text-red-400">Battle</h1>
        <p className="text-xs text-gray-500">Bosses spawn randomly. Fight or flee.</p>
      </div>

      {/* Player stats */}
      <div className="bg-gray-900 border border-gray-700 rounded-2xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-lg">🧍</span>
          <div>
            <p className="text-sm font-bold text-white">You · Lv.{formatNumber(state.level)}</p>
            <p className="text-xs text-gray-500">Prestige #{state.prestige} · x{state.prestigeBonus.multiplier.toFixed(2)}</p>
          </div>
        </div>
        <div className="grid grid-cols-4 gap-2">
          <div className="bg-red-950/50 border border-red-900/50 rounded-lg p-2 text-center">
            <p className="text-xs text-red-400">ATK</p>
            <p className="text-sm font-black">{formatNumber(playerStats.atk)}</p>
          </div>
          <div className="bg-blue-950/50 border border-blue-900/50 rounded-lg p-2 text-center">
            <p className="text-xs text-blue-400">DEF</p>
            <p className="text-sm font-black">{formatNumber(playerStats.def)}</p>
          </div>
          <div className="bg-green-950/50 border border-green-900/50 rounded-lg p-2 text-center">
            <p className="text-xs text-green-400">SPD</p>
            <p className="text-sm font-black">{formatNumber(playerStats.spd)}</p>
          </div>
          <div className="bg-purple-950/50 border border-purple-900/50 rounded-lg p-2 text-center">
            <p className="text-xs text-purple-400">HP</p>
            <p className="text-sm font-black">{formatNumber(playerStats.hp)}</p>
          </div>
        </div>
      </div>

      {/* Last battle result */}
      {lastBossResult && !activeBoss && (
        <div className={`rounded-2xl border p-4 ${lastBossResult.won
          ? "bg-green-950 border-green-800"
          : "bg-red-950 border-red-800"
        }`}>
          <div className="flex items-center gap-3">
            <span className="text-3xl">{lastBossResult.won ? "🏆" : "💀"}</span>
            <div>
              <p className={`font-black text-lg ${lastBossResult.won ? "text-green-400" : "text-red-400"}`}>
                {lastBossResult.won ? "VICTORY!" : "DEFEATED"}
              </p>
              {lastBossResult.won && lastBossResult.becameAlly && (
                <p className="text-xs text-yellow-400">The boss joined your ranks!</p>
              )}
              {!lastBossResult.won && (
                <p className="text-xs text-red-300">Lost {lastBossResult.levelsLost} levels.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Active boss */}
      {activeBoss ? (
        <div className="bg-red-950 border border-red-800 rounded-2xl overflow-hidden">
          <div className="bg-red-900/50 px-4 py-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="animate-pulse text-red-400">⚠️</span>
              <p className="text-sm font-bold text-red-300 uppercase tracking-widest">Boss Encountered!</p>
            </div>
            <span className="text-xs text-red-400">Lv.{activeBoss.level}</span>
          </div>
          <div className="p-4 space-y-4">
            <div className="text-center">
              <div className="text-6xl mb-2 animate-bounce">👹</div>
              <h2 className="text-xl font-black text-white">{activeBoss.name}</h2>
              <p className="text-xs text-red-300 mt-1">
                Level {activeBoss.level} · {activeBoss.level > state.level ? "⬆️ Stronger" : "⬇️ Weaker"} than you
              </p>
            </div>

            {/* Boss HP */}
            <div>
              <div className="flex justify-between text-xs text-gray-400 mb-1">
                <span>Boss HP</span>
                <span>{formatNumber(activeBoss.maxHp)}</span>
              </div>
              <div className="w-full h-3 bg-gray-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-red-700 to-red-500 rounded-full"
                  style={{ width: `${bossHpPct}%` }}
                />
              </div>
            </div>

            {/* Boss stats */}
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-gray-900/70 rounded-lg p-2 text-center">
                <p className="text-xs text-red-400">ATK</p>
                <p className="text-sm font-black">{formatNumber(activeBoss.atk)}</p>
              </div>
              <div className="bg-gray-900/70 rounded-lg p-2 text-center">
                <p className="text-xs text-blue-400">DEF</p>
                <p className="text-sm font-black">{formatNumber(activeBoss.def)}</p>
              </div>
              <div className="bg-gray-900/70 rounded-lg p-2 text-center">
                <p className="text-xs text-green-400">SPD</p>
                <p className="text-sm font-black">{formatNumber(activeBoss.spd)}</p>
              </div>
            </div>

            {activeBoss.canBecomeAlly && activeBoss.npcTemplateId && (
              <div className="bg-yellow-950 border border-yellow-800 rounded-lg p-2 text-xs text-yellow-300 flex items-center gap-2">
                <span>✨</span>
                <span>5% chance: This boss can become your ally if defeated!</span>
              </div>
            )}

            {/* Risk warning */}
            {activeBoss.level > state.level + 20 && (
              <div className="bg-orange-950 border border-orange-800 rounded-lg p-2 text-xs text-orange-300 flex items-center gap-2">
                <span>⚠️</span>
                <span>Danger! Boss is {activeBoss.level - state.level} levels above you. Defeat means level loss.</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handleFight}
                className="bg-red-700 hover:bg-red-600 text-white rounded-xl py-3 font-black text-sm transition-colors"
              >
                ⚔️ FIGHT
              </button>
              <button
                onClick={handleDismiss}
                className="bg-gray-700 hover:bg-gray-600 text-white rounded-xl py-3 font-bold text-sm transition-colors"
              >
                🏃 FLEE
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-gray-900 border border-gray-700 rounded-2xl p-8 text-center">
          <p className="text-5xl mb-3">🌑</p>
          <p className="text-gray-400 font-bold">No boss active</p>
          <p className="text-xs text-gray-600 mt-1">Bosses appear randomly as you progress.</p>
          <p className="text-xs text-gray-600">They auto-dismiss after 60 seconds if ignored.</p>
        </div>
      )}

      {/* Battle log */}
      {showLog && battleLog.length > 0 && (
        <div className="bg-gray-900 border border-gray-700 rounded-2xl p-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs text-gray-500 uppercase tracking-widest">Battle Log</p>
            <button onClick={() => setShowLog(false)} className="text-gray-500 text-sm">Hide</button>
          </div>
          <div className="space-y-1 font-mono">
            {battleLog.map((line, i) => (
              <p key={i} className="text-xs text-gray-400">{line}</p>
            ))}
          </div>
        </div>
      )}

      {/* Boss allies */}
      {state.bossAllyIds.length > 0 && (
        <div className="bg-gray-900 border border-gray-700 rounded-2xl p-4">
          <p className="text-xs text-gray-500 uppercase tracking-widest mb-3">
            Tamed Bosses ({state.bossAllyIds.length})
          </p>
          <p className="text-xs text-gray-500 mb-3">These bosses joined your ranks and appear in the summon pool.</p>
          <div className="space-y-2">
            {state.bossAllyIds.map((id) => {
              const tmpl = NPC_POOL.find((n) => n.id === id);
              const npc = state.ownedNpcs[id];
              if (!tmpl) return null;
              return (
                <div key={id} className="flex items-center gap-3 bg-red-950/30 border border-red-900/40 rounded-xl p-3">
                  <span className="text-2xl">👹</span>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-white">{tmpl.name}</p>
                    <p className={`text-xs ${RARITY_COLORS[tmpl.rarity]}`}>{tmpl.class} · {tmpl.rarity}</p>
                  </div>
                  {npc && <p className="text-sm font-black text-amber-400">Lv.{npc.level}</p>}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Info */}
      <div className="bg-gray-900 border border-gray-700 rounded-2xl p-4 space-y-2">
        <p className="text-xs text-gray-500 uppercase tracking-widest mb-2">Battle System</p>
        <p className="text-xs text-gray-400">• Bosses are 10-100 levels from your current level</p>
        <p className="text-xs text-gray-400">• Auto-battle based on ATK, DEF, SPD, HP stats</p>
        <p className="text-xs text-gray-400">• Defeat means you lose levels based on level gap</p>
        <p className="text-xs text-gray-400">• Win to earn gold and occasionally tickets</p>
        <p className="text-xs text-gray-400">• 5% chance: a boss you beat becomes a permanent ally</p>
        <p className="text-xs text-gray-400">• Equipment significantly boosts your combat stats</p>
      </div>
    </div>
  );
}
