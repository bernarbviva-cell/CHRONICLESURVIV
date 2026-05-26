import { useState } from "react";
import { useGame } from "@/game/store";
import { NPC_POOL, RARITY_COLORS, RARITY_BG } from "@/game/data";
import { rollGacha } from "@/game/engine";

type SummonResult = { templateId: string; rarity: string; isNew: boolean; isDuplicate: boolean };

const RARITY_LABEL: Record<string, string> = {
  common: "COMMON",
  uncommon: "UNCOMMON",
  rare: "RARE",
  epic: "EPIC",
  legendary: "LEGENDARY",
};

const RARITY_GLOW: Record<string, string> = {
  common: "",
  uncommon: "shadow-green-500/30 shadow-lg",
  rare: "shadow-blue-500/40 shadow-xl",
  epic: "shadow-purple-500/50 shadow-xl",
  legendary: "shadow-yellow-400/60 shadow-2xl ring-1 ring-yellow-400/50",
};

function SummonCard({ result, onClose }: { result: SummonResult; onClose: () => void }) {
  const template = NPC_POOL.find((n) => n.id === result.templateId);
  if (!template) return null;

  return (
    <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div
        className={`rounded-2xl p-6 text-center max-w-xs w-full border ${RARITY_BG[template.rarity]} ${RARITY_GLOW[template.rarity]}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-20 h-20 rounded-full bg-gray-700 mx-auto mb-3 flex items-center justify-center text-4xl">
          {template.class === "Warrior" ? "⚔️" :
           template.class === "Mage" ? "🔮" :
           template.class === "Scout" ? "🏃" :
           template.class === "Medic" ? "💊" :
           template.class === "Hunter" ? "🏹" :
           template.class === "Rogue" ? "🗡️" :
           template.class === "Shaman" ? "🌀" :
           template.class === "Engineer" ? "🔧" : "👤"}
        </div>
        {result.isNew && (
          <div className="bg-amber-500 text-amber-950 text-xs font-black px-3 py-1 rounded-full mb-2 inline-block">
            NEW!
          </div>
        )}
        {result.isDuplicate && (
          <div className="bg-gray-600 text-gray-200 text-xs font-bold px-3 py-1 rounded-full mb-2 inline-block">
            DUPLICATE +LV
          </div>
        )}
        <p className={`text-xs font-bold tracking-widest mb-1 ${RARITY_COLORS[template.rarity]}`}>
          {RARITY_LABEL[template.rarity]}
        </p>
        <h2 className="text-xl font-black text-white mb-1">{template.name}</h2>
        <p className="text-sm text-gray-400 mb-3">{template.class}</p>
        <p className="text-xs text-gray-500 mb-4">{template.description}</p>
        <div className="grid grid-cols-4 gap-2 mb-4 text-center">
          <div className="bg-gray-900/50 rounded-lg p-2">
            <p className="text-xs text-red-400">ATK</p>
            <p className="text-sm font-bold">{template.baseAtk}</p>
          </div>
          <div className="bg-gray-900/50 rounded-lg p-2">
            <p className="text-xs text-blue-400">DEF</p>
            <p className="text-sm font-bold">{template.baseDef}</p>
          </div>
          <div className="bg-gray-900/50 rounded-lg p-2">
            <p className="text-xs text-green-400">SPD</p>
            <p className="text-sm font-bold">{template.baseSpd}</p>
          </div>
          <div className="bg-gray-900/50 rounded-lg p-2">
            <p className="text-xs text-yellow-400">HP</p>
            <p className="text-sm font-bold">{template.baseHp}</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="w-full bg-gray-700 hover:bg-gray-600 text-white rounded-xl py-2 text-sm font-bold"
        >
          Continue
        </button>
      </div>
    </div>
  );
}

function MultiSummonResults({ results, onClose }: { results: SummonResult[]; onClose: () => void }) {
  return (
    <div className="fixed inset-0 bg-black/90 flex flex-col items-center justify-start z-50 overflow-y-auto p-4" onClick={onClose}>
      <div className="w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-center text-xl font-black text-white mb-4 pt-4">10x Summon Results</h2>
        <div className="grid grid-cols-2 gap-3 mb-6">
          {results.map((result, i) => {
            const template = NPC_POOL.find((n) => n.id === result.templateId);
            if (!template) return null;
            return (
              <div key={i} className={`rounded-xl p-3 border ${RARITY_BG[template.rarity]} ${RARITY_GLOW[template.rarity]}`}>
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center text-lg shrink-0">
                    {template.class === "Warrior" ? "⚔️" :
                     template.class === "Mage" ? "🔮" :
                     template.class === "Scout" ? "🏃" :
                     template.class === "Medic" ? "💊" :
                     template.class === "Hunter" ? "🏹" : "👤"}
                  </div>
                  <div className="min-w-0">
                    <p className={`text-xs font-bold ${RARITY_COLORS[template.rarity]}`}>
                      {RARITY_LABEL[template.rarity]}
                    </p>
                    <p className="text-sm font-bold text-white truncate">{template.name}</p>
                    <p className="text-xs text-gray-400">{template.class}</p>
                    {result.isNew && <span className="text-xs text-amber-400 font-bold">NEW!</span>}
                    {result.isDuplicate && <span className="text-xs text-gray-400">+LV</span>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <button
          onClick={onClose}
          className="w-full bg-amber-600 hover:bg-amber-500 text-white rounded-xl py-3 font-bold mb-4"
        >
          Close
        </button>
      </div>
    </div>
  );
}

export default function SummonPage() {
  const { state, dispatch } = useGame();
  const [singleResult, setSingleResult] = useState<SummonResult | null>(null);
  const [multiResults, setMultiResults] = useState<SummonResult[] | null>(null);

  function handleSingle() {
    if (state.tickets < 1) return;
    const results = rollGacha(state, state.bossAllyIds, 1);
    dispatch({ type: "GACHA", count: 1 });
    setSingleResult(results[0]);
  }

  function handleMulti() {
    if (state.tickets < 10) return;
    const results = rollGacha(state, state.bossAllyIds, 10);
    dispatch({ type: "GACHA", count: 10 });
    setMultiResults(results);
  }

  const rarityRates = [
    { rarity: "legendary", rate: "1%", color: "text-yellow-400" },
    { rarity: "epic", rate: "4%", color: "text-purple-400" },
    { rarity: "rare", rate: "15%", color: "text-blue-400" },
    { rarity: "uncommon", rate: "30%", color: "text-green-400" },
    { rarity: "common", rate: "50%", color: "text-gray-400" },
  ];

  const npcCount = Object.keys(state.ownedNpcs).length;
  const bossAllyCount = state.bossAllyIds.length;

  return (
    <div className="p-4 space-y-4">
      {singleResult && (
        <SummonCard result={singleResult} onClose={() => setSingleResult(null)} />
      )}
      {multiResults && (
        <MultiSummonResults results={multiResults} onClose={() => setMultiResults(null)} />
      )}

      <div className="text-center pt-2">
        <h1 className="text-2xl font-bold text-amber-400">Summon Gate</h1>
        <p className="text-xs text-gray-500 mt-0.5">1000 unique survivors await</p>
      </div>

      {/* Tickets */}
      <div className="bg-gradient-to-br from-amber-950 to-gray-900 border border-amber-800/50 rounded-2xl p-4 text-center">
        <p className="text-xs text-amber-400/70 uppercase tracking-widest">Tickets</p>
        <p className="text-5xl font-black text-amber-400">{state.tickets}</p>
        <p className="text-xs text-gray-500 mt-1">Earned from level-up drops & events</p>
      </div>

      {/* Summon buttons */}
      <div className="space-y-3">
        <button
          onClick={handleSingle}
          disabled={state.tickets < 1}
          className="w-full bg-gradient-to-r from-blue-800 to-blue-700 hover:from-blue-700 hover:to-blue-600 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-2xl py-4 font-bold text-lg flex items-center justify-center gap-2 transition-all"
        >
          <span>🎰</span>
          <div>
            <p>Summon x1</p>
            <p className="text-xs font-normal opacity-70">1 Ticket</p>
          </div>
        </button>

        <button
          onClick={handleMulti}
          disabled={state.tickets < 10}
          className="w-full bg-gradient-to-r from-purple-800 to-purple-700 hover:from-purple-700 hover:to-purple-600 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-2xl py-4 font-bold text-lg flex items-center justify-center gap-2 transition-all relative overflow-hidden"
        >
          <span className="absolute top-1 right-2 text-xs bg-yellow-500 text-yellow-950 px-2 py-0.5 rounded-full font-black">BEST VALUE</span>
          <span>🎰</span>
          <div>
            <p>Summon x10</p>
            <p className="text-xs font-normal opacity-70">10 Tickets</p>
          </div>
        </button>
      </div>

      {/* Rates */}
      <div className="bg-gray-900 border border-gray-700 rounded-2xl p-4">
        <p className="text-xs text-gray-500 uppercase tracking-widest mb-3">Summon Rates</p>
        <div className="space-y-2">
          {rarityRates.map((r) => (
            <div key={r.rarity} className="flex items-center justify-between">
              <span className={`text-sm font-bold capitalize ${r.color}`}>{r.rarity}</span>
              <div className="flex items-center gap-2">
                <div className="w-24 h-1.5 bg-gray-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      r.rarity === "legendary" ? "bg-yellow-400" :
                      r.rarity === "epic" ? "bg-purple-400" :
                      r.rarity === "rare" ? "bg-blue-400" :
                      r.rarity === "uncommon" ? "bg-green-400" : "bg-gray-500"
                    }`}
                    style={{ width: r.rate }}
                  />
                </div>
                <span className={`text-sm font-mono ${r.color}`}>{r.rate}</span>
              </div>
            </div>
          ))}
        </div>
        {bossAllyCount > 0 && (
          <p className="text-xs text-red-400 mt-3 border-t border-gray-700 pt-2">
            🔥 {bossAllyCount} defeated boss(es) in summon pool (10% chance)
          </p>
        )}
      </div>

      {/* Collection */}
      <div className="bg-gray-900 border border-gray-700 rounded-2xl p-4">
        <p className="text-xs text-gray-500 uppercase tracking-widest mb-2">Your Collection</p>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-2xl font-black text-white">{npcCount} <span className="text-sm font-normal text-gray-500">/ 1000</span></p>
            <p className="text-xs text-gray-500">Allies discovered</p>
          </div>
          <div className="w-16 h-16 relative">
            <svg viewBox="0 0 36 36" className="rotate-[-90deg] w-full h-full">
              <circle cx="18" cy="18" r="15.9" fill="none" stroke="#374151" strokeWidth="3" />
              <circle
                cx="18" cy="18" r="15.9" fill="none"
                stroke="#f59e0b" strokeWidth="3"
                strokeDasharray={`${(npcCount / 1000) * 100} 100`}
                strokeLinecap="round"
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-amber-400">
              {Math.floor((npcCount / 1000) * 100)}%
            </span>
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="bg-gray-900 border border-gray-700 rounded-2xl p-4 space-y-2">
        <p className="text-xs text-gray-500 uppercase tracking-widest mb-2">How Gacha Works</p>
        <p className="text-xs text-gray-400">• 1000 unique NPCs can be discovered</p>
        <p className="text-xs text-gray-400">• Duplicates level up your ally (up to Lv.1000)</p>
        <p className="text-xs text-gray-400">• Higher level allies gift you tickets more often</p>
        <p className="text-xs text-gray-400">• Bosses you defeat may join your gacha pool</p>
        <p className="text-xs text-gray-400">• Get tickets from level-ups (5% chance) & events</p>
      </div>
    </div>
  );
}
