import { useState } from "react";
import { useGame } from "@/game/store";
import { NPC_POOL, RARITY_COLORS, RARITY_BG, RARITY_MULTIPLIER, APARTMENT_ACTIVITIES } from "@/game/data";
import { getAllyGiftChance, formatChance, formatNumber } from "@/game/engine";

type View = "roster" | "apartment";

const CLASS_ICONS: Record<string, string> = {
  Warrior: "⚔️", Scout: "🏃", Medic: "💊", Engineer: "🔧", Mage: "🔮",
  Hunter: "🏹", Rogue: "🗡️", Shaman: "🌀", Berserker: "💢", Sage: "📖",
  Guardian: "🛡️", Assassin: "🌑", Cleric: "✨", Ranger: "🌿", Warden: "🏔️",
  Pyromancer: "🔥", Cryomancer: "❄️", Electromancer: "⚡", Shadowblade: "🌫️", Vanguard: "🚩",
};

const RARITY_STARS: Record<string, string> = {
  common: "★", uncommon: "★★", rare: "★★★", epic: "★★★★", legendary: "★★★★★",
};

function seededActivity(templateId: string): string {
  const idx = parseInt(templateId.replace("npc_", "")) % APARTMENT_ACTIVITIES.length;
  return APARTMENT_ACTIVITIES[idx];
}

export default function AlliesPage() {
  const { state } = useGame();
  const [view, setView] = useState<View>("roster");
  const [filterRarity, setFilterRarity] = useState<string>("all");
  const [selected, setSelected] = useState<string | null>(null);

  const ownedIds = Object.keys(state.ownedNpcs);
  const alliesCount = ownedIds.length;

  const filteredIds = ownedIds.filter((id) => {
    const tmpl = NPC_POOL.find((n) => n.id === id);
    if (!tmpl) return false;
    if (filterRarity !== "all" && tmpl.rarity !== filterRarity) return false;
    return true;
  });

  const sortedIds = [...filteredIds].sort((a, b) => {
    const ta = NPC_POOL.find((n) => n.id === a)!;
    const tb = NPC_POOL.find((n) => n.id === b)!;
    const rarityOrder = { legendary: 0, epic: 1, rare: 2, uncommon: 3, common: 4 };
    const ra = rarityOrder[ta.rarity] ?? 5;
    const rb = rarityOrder[tb.rarity] ?? 5;
    if (ra !== rb) return ra - rb;
    return (state.ownedNpcs[b]?.level ?? 0) - (state.ownedNpcs[a]?.level ?? 0);
  });

  const selectedNpc = selected ? state.ownedNpcs[selected] : null;
  const selectedTemplate = selected ? NPC_POOL.find((n) => n.id === selected) : null;

  return (
    <div className="p-4 space-y-4">
      <div className="text-center pt-2">
        <h1 className="text-2xl font-bold text-amber-400">Allies</h1>
        <p className="text-xs text-gray-500">{alliesCount} / 1000 discovered</p>
      </div>

      {/* View toggle */}
      <div className="flex bg-gray-900 border border-gray-700 rounded-xl p-1 gap-1">
        {(["roster", "apartment"] as View[]).map((v) => (
          <button
            key={v}
            onClick={() => { setView(v); setSelected(null); }}
            className={`flex-1 py-2 rounded-lg text-sm font-bold capitalize transition-colors ${
              view === v ? "bg-amber-600 text-white" : "text-gray-400 hover:text-gray-200"
            }`}
          >
            {v === "roster" ? "📋 Roster" : "🏠 Apartment"}
          </button>
        ))}
      </div>

      {/* Detail panel */}
      {selected && selectedNpc && selectedTemplate && (
        <div className={`rounded-2xl border p-4 ${RARITY_BG[selectedTemplate.rarity]}`}>
          <div className="flex items-start gap-3">
            <div className="w-14 h-14 rounded-full bg-gray-700 flex items-center justify-center text-2xl shrink-0">
              {CLASS_ICONS[selectedTemplate.class] ?? "👤"}
            </div>
            <div className="flex-1 min-w-0">
              <p className={`text-xs font-bold ${RARITY_COLORS[selectedTemplate.rarity]}`}>
                {RARITY_STARS[selectedTemplate.rarity]} {selectedTemplate.rarity.toUpperCase()}
              </p>
              <p className="text-lg font-black text-white">{selectedTemplate.name}</p>
              <p className="text-xs text-gray-400">{selectedTemplate.class}</p>
            </div>
            <button onClick={() => setSelected(null)} className="text-gray-500 hover:text-gray-300 text-xl">✕</button>
          </div>
          <div className="grid grid-cols-4 gap-2 mt-3">
            <div className="bg-gray-900/50 rounded-lg p-2 text-center">
              <p className="text-xs text-gray-500">LV</p>
              <p className="text-sm font-black text-amber-400">{selectedNpc.level}</p>
            </div>
            <div className="bg-gray-900/50 rounded-lg p-2 text-center">
              <p className="text-xs text-gray-500">Copies</p>
              <p className="text-sm font-black">{selectedNpc.copies}</p>
            </div>
            <div className="bg-gray-900/50 rounded-lg p-2 text-center">
              <p className="text-xs text-gray-500">ATK</p>
              <p className="text-sm font-black text-red-400">{selectedTemplate.baseAtk * selectedNpc.level}</p>
            </div>
            <div className="bg-gray-900/50 rounded-lg p-2 text-center">
              <p className="text-xs text-gray-500">DEF</p>
              <p className="text-sm font-black text-blue-400">{selectedTemplate.baseDef * selectedNpc.level}</p>
            </div>
          </div>
          <div className="mt-3 bg-gray-900/50 rounded-lg p-3">
            <p className="text-xs text-gray-500 mb-1">Gift Chance (per tick)</p>
            <p className="text-sm font-bold text-yellow-400">
              {formatChance(getAllyGiftChance(selectedNpc, selectedTemplate.rarity))}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Rarity multiplier: x{RARITY_MULTIPLIER[selectedTemplate.rarity]} | Gifts: {selectedTemplate.gift}
            </p>
          </div>
          <p className="text-xs text-gray-500 mt-2">{selectedTemplate.description}</p>
        </div>
      )}

      {/* Roster view */}
      {view === "roster" && (
        <>
          {/* Rarity filter */}
          <div className="flex gap-1 overflow-x-auto pb-1">
            {["all", "legendary", "epic", "rare", "uncommon", "common"].map((r) => (
              <button
                key={r}
                onClick={() => setFilterRarity(r)}
                className={`shrink-0 px-3 py-1 rounded-full text-xs font-bold capitalize transition-colors ${
                  filterRarity === r
                    ? r === "all" ? "bg-amber-600 text-white" :
                      r === "legendary" ? "bg-yellow-500 text-yellow-950" :
                      r === "epic" ? "bg-purple-600 text-white" :
                      r === "rare" ? "bg-blue-600 text-white" :
                      r === "uncommon" ? "bg-green-600 text-white" : "bg-gray-600 text-white"
                    : "bg-gray-800 text-gray-400"
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          {alliesCount === 0 ? (
            <div className="text-center py-12">
              <p className="text-4xl mb-3">🎰</p>
              <p className="text-gray-500">No allies yet. Summon some!</p>
            </div>
          ) : (
            <div className="space-y-2">
              {sortedIds.map((id) => {
                const tmpl = NPC_POOL.find((n) => n.id === id);
                const npc = state.ownedNpcs[id];
                if (!tmpl || !npc) return null;
                const giftChance = getAllyGiftChance(npc, tmpl.rarity);
                const isBossAlly = state.bossAllyIds.includes(id);

                return (
                  <button
                    key={id}
                    onClick={() => setSelected(selected === id ? null : id)}
                    className={`w-full text-left rounded-xl border p-3 flex items-center gap-3 transition-colors ${
                      selected === id
                        ? RARITY_BG[tmpl.rarity]
                        : "bg-gray-900 border-gray-700 hover:border-gray-500"
                    }`}
                  >
                    <div className="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center text-xl shrink-0">
                      {CLASS_ICONS[tmpl.class] ?? "👤"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-bold text-white truncate">{tmpl.name}</p>
                        {isBossAlly && <span className="text-xs bg-red-900 text-red-400 px-1 rounded">BOSS</span>}
                      </div>
                      <p className={`text-xs ${RARITY_COLORS[tmpl.rarity]}`}>
                        {RARITY_STARS[tmpl.rarity]} {tmpl.class}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-black text-amber-400">Lv.{npc.level}</p>
                      <p className="text-xs text-gray-500">{npc.copies}x</p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Apartment view */}
      {view === "apartment" && (
        <>
          <div className="bg-gray-900 border border-gray-700 rounded-2xl p-3 text-center">
            <p className="text-xs text-gray-500">Your allies' living quarters. {alliesCount} residents.</p>
          </div>

          {alliesCount === 0 ? (
            <div className="text-center py-12">
              <p className="text-4xl mb-3">🏠</p>
              <p className="text-gray-500">The apartment is empty. Summon allies first!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {sortedIds.slice(0, 20).map((id) => {
                const tmpl = NPC_POOL.find((n) => n.id === id);
                const npc = state.ownedNpcs[id];
                if (!tmpl || !npc) return null;
                const activity = seededActivity(id);
                const floor = Math.floor(parseInt(id.replace("npc_", "")) / 10) + 1;
                const room = (parseInt(id.replace("npc_", "")) % 10) + 1;

                return (
                  <div key={id} className="bg-gray-900 border border-gray-700 rounded-xl overflow-hidden">
                    <div className={`px-3 py-1.5 text-xs text-gray-400 border-b border-gray-700 flex justify-between`}>
                      <span>Floor {floor}, Room {room}</span>
                      <span className={RARITY_COLORS[tmpl.rarity]}>{tmpl.rarity}</span>
                    </div>
                    <div className="p-3 flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-gray-700 flex items-center justify-center text-xl shrink-0">
                        {CLASS_ICONS[tmpl.class] ?? "👤"}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-white">{tmpl.name}</p>
                        <p className="text-xs text-gray-400 italic">"{tmpl.name.split(" ")[0]} {activity}"</p>
                        <p className="text-xs text-gray-600 mt-0.5">
                          Lv.{npc.level} · Gift: {tmpl.gift}
                        </p>
                      </div>
                      <div className="shrink-0">
                        <span className="text-xl">
                          {npc.level >= 500 ? "😄" :
                           npc.level >= 200 ? "🙂" :
                           npc.level >= 50 ? "😐" : "😶"}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
              {alliesCount > 20 && (
                <p className="text-center text-xs text-gray-500 py-2">
                  +{alliesCount - 20} more allies in other rooms
                </p>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
