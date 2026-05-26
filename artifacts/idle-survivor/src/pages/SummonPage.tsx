import { useState, useEffect, useRef } from "react";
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

const CLASS_ICON: Record<string, string> = {
  Warrior: "⚔️", Mage: "🔮", Scout: "🏃", Medic: "💊",
  Hunter: "🏹", Rogue: "🗡️", Shaman: "🌀", Engineer: "🔧",
};

const RARITY_ORDER = ["legendary", "epic", "rare", "uncommon", "common"];

function bestResult(results: SummonResult[]): SummonResult {
  for (const r of RARITY_ORDER) {
    const found = results.find((x) => x.rarity === r);
    if (found) return found;
  }
  return results[0];
}

interface ToastState {
  results: SummonResult[];
  multi: boolean;
}

function SummonToast({ toast, onDone }: { toast: ToastState; onDone: () => void }) {
  const [visible, setVisible] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    // Fade in after 2 seconds
    const fadeIn = setTimeout(() => setVisible(true), 2000);
    // Auto-dismiss after 2s + 3.5s = 5.5s
    timerRef.current = setTimeout(() => {
      setVisible(false);
      setTimeout(onDone, 400);
    }, 5500);

    return () => {
      clearTimeout(fadeIn);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [onDone]);

  const best = bestResult(toast.results);
  const bestTemplate = NPC_POOL.find((n) => n.id === best.templateId);
  const newCount = toast.results.filter((r) => r.isNew).length;
  const dupCount = toast.results.filter((r) => r.isDuplicate).length;

  const rarityBorder: Record<string, string> = {
    common: "border-gray-500",
    uncommon: "border-green-500",
    rare: "border-blue-500",
    epic: "border-purple-500",
    legendary: "border-yellow-400",
  };

  return (
    <div
      className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[90vw] max-w-sm transition-all duration-400 ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-3 pointer-events-none"
      }`}
      onClick={() => {
        setVisible(false);
        setTimeout(onDone, 400);
      }}
    >
      <div className={`rounded-2xl border-2 ${rarityBorder[best.rarity]} bg-gray-950/95 backdrop-blur shadow-2xl ${RARITY_GLOW[best.rarity]} overflow-hidden`}>
        {/* Top strip */}
        <div className={`${RARITY_BG[best.rarity]} px-4 py-2 flex items-center justify-between`}>
          <span className={`text-xs font-black tracking-widest ${RARITY_COLORS[best.rarity]}`}>
            {toast.multi ? `${toast.results.length}x SUMMON` : "SUMMON RESULT"}
          </span>
          {best.isNew && (
            <span className="bg-amber-400 text-amber-950 text-xs font-black px-2 py-0.5 rounded-full">NEW!</span>
          )}
          {best.isDuplicate && !best.isNew && (
            <span className="bg-gray-600 text-gray-200 text-xs font-bold px-2 py-0.5 rounded-full">+LV</span>
          )}
        </div>

        {/* Main content */}
        <div className="px-4 py-3 flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-gray-800 flex items-center justify-center text-2xl shrink-0">
            {CLASS_ICON[bestTemplate?.class ?? ""] ?? "👤"}
          </div>
          <div className="flex-1 min-w-0">
            <p className={`text-xs font-bold tracking-widest ${RARITY_COLORS[best.rarity]}`}>
              {RARITY_LABEL[best.rarity]}
              {toast.multi && " · BEST PULL"}
            </p>
            <p className="text-base font-black text-white truncate">{bestTemplate?.name ?? "Unknown"}</p>
            <p className="text-xs text-gray-400">{bestTemplate?.class}</p>
          </div>
          {toast.multi && (
            <div className="text-right shrink-0">
              {newCount > 0 && <p className="text-xs text-amber-400 font-bold">{newCount} NEW</p>}
              {dupCount > 0 && <p className="text-xs text-gray-400">{dupCount} +LV</p>}
            </div>
          )}
        </div>

        {/* Progress bar — auto-dismiss timer */}
        <div className="h-0.5 bg-gray-800 mx-4 mb-3 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full ${RARITY_COLORS[best.rarity].replace("text-", "bg-")}`}
            style={{
              animation: visible ? "shrink 3.5s linear forwards" : "none",
            }}
          />
        </div>
        <p className="text-center text-xs text-gray-600 mb-3">Tap to dismiss</p>
      </div>
    </div>
  );
}

export default function SummonPage() {
  const { state, dispatch } = useGame();
  const [toast, setToast] = useState<ToastState | null>(null);

  function handleSingle() {
    if (state.tickets < 1) return;
    const results = rollGacha(state, state.bossAllyIds, 1);
    dispatch({ type: "GACHA", count: 1 });
    setToast({ results, multi: false });
  }

  function handleMulti() {
    if (state.tickets < 10) return;
    const results = rollGacha(state, state.bossAllyIds, 10);
    dispatch({ type: "GACHA", count: 10 });
    setToast({ results, multi: true });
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
      {/* Toast notification — fades in 2s after pull */}
      {toast && (
        <SummonToast toast={toast} onDone={() => setToast(null)} />
      )}

      <style>{`
        @keyframes shrink {
          from { width: 100%; }
          to { width: 0%; }
        }
      `}</style>

      <div className="text-center pt-2">
        <h1 className="text-2xl font-bold text-amber-400">Summon Gate</h1>
        <p className="text-xs text-gray-500 mt-0.5">1000 unique survivors await</p>
      </div>

      {/* Tickets */}
      <div className="bg-gradient-to-br from-amber-950 to-gray-900 border border-amber-800/50 rounded-2xl p-4 text-center">
        <p className="text-xs text-amber-400/70 uppercase tracking-widest">Tickets</p>
        <p className="text-5xl font-black text-amber-400">{state.tickets}</p>
        <p className="text-xs text-gray-500 mt-1">Earned from scavenge, level-ups & events</p>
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
        <p className="text-xs text-gray-400">• Get tickets from scavenge, level-ups & events</p>
      </div>
    </div>
  );
}
