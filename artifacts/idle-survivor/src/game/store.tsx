import React, { createContext, useContext, useReducer, useEffect, useRef } from "react";
import type { GameState, Item, EquippedItem } from "./types";
import {
  computeTickChance, computeDropChance, getTicketBoxItem, generateBoss,
  simulateBattle, getAllyGiftChance, getRandomEvent, rollGacha, TICK_INTERVAL,
  computeScavengeCooldown, computeScavengeRewards, computeRaidDuration,
  computeAllyBondMult, UPGRADE_COSTS, getAvailableDungeons,
} from "./engine";
import { NPC_POOL, SKILLS, DUNGEONS, REGIONS } from "./data";

const STORAGE_KEY = "idle_survivor_save_v4";

const initialPrestigeBonus = {
  multiplier: 1,
  tickBonus: 0,
  startingGold: 0,
  startingTickets: 0,
  startingEquipment: [] as string[],
};

const defaultUpgrades = {
  survivorEdge: 0, scavengerPack: 0, lookoutPost: 0,
  goldVault: 0, raidEfficiency: 0, allyBond: 0, bossHunter: 0, rallyPoint: 0,
};

const defaultState: GameState = {
  level: 1,
  tickets: 5,
  gold: 0,
  prestige: 0,
  prestigeBonus: initialPrestigeBonus,
  unlockedSkillIds: [],
  equipment: { head: null, body: null, weapon: null, accessory: null },
  inventory: [],
  ownedNpcs: {},
  bossAllyIds: [],
  currentRegionIdx: 0,
  activeRaid: null,
  lastRaidResult: null,
  activeBoss: null,
  lastBossResult: null,
  activeEvent: null,
  eventHistory: [],
  recentLog: [],
  lastTickTime: Date.now(),
  lastScavengeTime: 0,
  upgrades: defaultUpgrades,
  totalLevelGained: 0,
  totalGachaPulls: 0,
  initialized: true,
};

type UpgradeKey = "survivorEdge" | "scavengerPack" | "lookoutPost" | "goldVault" | "raidEfficiency" | "allyBond" | "bossHunter" | "rallyPoint";

type Action =
  | { type: "TICK" }
  | { type: "GACHA"; count: number }
  | { type: "BUY_UPGRADE"; upgrade: UpgradeKey }
  | { type: "EQUIP_ITEM"; item: Item }
  | { type: "USE_LEVEL_ITEM"; item: Item }
  | { type: "CLAIM_EVENT" }
  | { type: "COLLECT_RAID" }
  | { type: "FIGHT_BOSS" }
  | { type: "DISMISS_BOSS" }
  | { type: "PRESTIGE" }
  | { type: "LOAD"; state: GameState }
  | { type: "RESET" };

function addLog(logs: string[], msg: string): string[] {
  return [msg, ...logs].slice(0, 20);
}

function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case "LOAD":
      return {
        ...defaultState,
        ...action.state,
        upgrades: { ...defaultUpgrades, ...(action.state.upgrades ?? {}) },
        initialized: true,
      };
    case "RESET":
      return { ...defaultState, lastTickTime: Date.now() };

    case "BUY_UPGRADE": {
      const { upgrade } = action;
      const currentTier = state.upgrades[upgrade] ?? 0;
      if (currentTier >= 3) return state;
      const costs = UPGRADE_COSTS[upgrade];
      if (!costs) return state;
      const cost = costs[currentTier];
      if (state.gold < cost) return state;
      const upgradeNames: Record<string, string> = {
        survivorEdge:   "Survivor's Edge",
        scavengerPack:  "Scavenger's Pack",
        lookoutPost:    "Lookout Post",
        goldVault:      "Gold Vault",
        raidEfficiency: "Raid Efficiency",
        allyBond:       "Ally Bond",
        bossHunter:     "Boss Hunter",
        rallyPoint:     "Rally Point",
      };
      return {
        ...state,
        gold: state.gold - cost,
        upgrades: { ...state.upgrades, [upgrade]: currentTier + 1 },
        recentLog: addLog(state.recentLog, `⬆️ Upgraded: ${upgradeNames[upgrade]} Tier ${currentTier + 1}!`),
      };
    }

    case "TICK": {
      const now = Date.now();
      let s = { ...state, lastTickTime: now };

      // Boss expires after 60s
      if (s.activeBoss && now - s.activeBoss.spawnedAt > 60000) {
        s = { ...s, activeBoss: null };
      }

      // Event expires
      if (s.activeEvent && now - s.activeEvent.startedAt > s.activeEvent.duration) {
        s = { ...s, activeEvent: null };
      }

      // Auto-collect completed raid
      if (s.activeRaid && now >= s.activeRaid.endTime) {
        const dungeon = DUNGEONS.find((d) => d.id === s.activeRaid?.dungeonId);
        if (dungeon) {
          s = {
            ...s,
            activeRaid: null,
            gold: s.gold + dungeon.rewards.gold,
            tickets: s.tickets + dungeon.rewards.tickets,
            recentLog: addLog(s.recentLog, `⚔️ Raid done! +${dungeon.rewards.gold}g +${dungeon.rewards.tickets} tickets.`),
          };
        }
      }

      // Auto-start next raid whenever slot is free and allies exist
      if (!s.activeRaid) {
        const available = getAvailableDungeons(s);
        const allyIds = Object.keys(s.ownedNpcs);
        if (available.length > 0 && allyIds.length > 0) {
          const best = available
            .filter((d) => allyIds.length >= d.requiredAllies)
            .sort((a, b) => (b.rewards.gold + b.rewards.tickets * 50) - (a.rewards.gold + a.rewards.tickets * 50))[0];
          if (best) {
            const dur = computeRaidDuration(s, best.duration);
            s = {
              ...s,
              activeRaid: {
                dungeonId: best.id,
                allyIds: allyIds.slice(0, best.requiredAllies),
                startTime: now,
                endTime: now + dur,
              },
              lastRaidResult: null,
              recentLog: addLog(s.recentLog, `⚔️ Auto-raid: ${best.name} launched!`),
            };
          }
        }
      }

      // Random event (0.2% + rallyPoint bonus per tick)
      const eventChance = 0.002 + (s.upgrades?.rallyPoint ?? 0) * 0.001;
      if (!s.activeEvent && Math.random() < eventChance) {
        const event = getRandomEvent();
        s = {
          ...s,
          activeEvent: event,
          recentLog: addLog(s.recentLog, `📣 Event: ${event.title}!`),
        };
      }

      // Random boss spawn (0.5% + bossHunter bonus, level > 5)
      const bossChance = 0.005 + (s.upgrades?.bossHunter ?? 0) * 0.003;
      if (!s.activeBoss && s.level > 5 && Math.random() < bossChance) {
        const boss = generateBoss(s.level);
        s = {
          ...s,
          activeBoss: boss,
          recentLog: addLog(s.recentLog, `👹 Boss: ${boss.name} (Lv.${boss.level})!`),
        };
      }

      // Gold Vault passive income (+1 gold per tier per tick)
      const vaultIncome = s.upgrades?.goldVault ?? 0;
      if (vaultIncome > 0) {
        s = { ...s, gold: s.gold + vaultIncome };
      }

      // Ally gift check (with allyBond multiplier)
      const npcKeys = Object.keys(s.ownedNpcs);
      if (npcKeys.length > 0) {
        const randomKey = npcKeys[Math.floor(Math.random() * npcKeys.length)];
        const npc = s.ownedNpcs[randomKey];
        const template = NPC_POOL.find((n) => n.id === randomKey);
        if (npc && template) {
          const bondMult = computeAllyBondMult(s);
          const giftChance = getAllyGiftChance(npc, template.rarity) * bondMult;
          if (Math.random() < giftChance) {
            const giftTickets = Math.floor(Math.random() * 3) + 1;
            s = {
              ...s,
              tickets: s.tickets + giftTickets,
              recentLog: addLog(s.recentLog, `🎁 ${template.name} gifted ${giftTickets} ticket(s)!`),
            };
          }
        }
      }

      // Auto-scavenge (passive, runs on cooldown)
      const scavengeCooldown = computeScavengeCooldown(s);
      if (now - (s.lastScavengeTime ?? 0) >= scavengeCooldown) {
        const { levels, gold, tickets } = computeScavengeRewards(s);
        const newLevel = s.level + levels;
        const newSkills = [...s.unlockedSkillIds];
        for (const skill of SKILLS) {
          if (newLevel >= skill.unlockLevel && !newSkills.includes(skill.id)) {
            newSkills.push(skill.id);
          }
        }
        const newRegion = Math.min(9, Math.floor(newLevel / 1000));
        let logs = addLog(s.recentLog, `🔍 Auto-scavenge! +${levels} lvl, +${gold}g${tickets ? " +1🎟️" : ""}`);
        if (newRegion > s.currentRegionIdx) {
          logs = addLog(logs, `🌍 Region unlocked: ${REGIONS[newRegion]?.name}!`);
        }
        s = {
          ...s,
          level: newLevel,
          gold: s.gold + gold,
          tickets: s.tickets + tickets,
          unlockedSkillIds: newSkills,
          currentRegionIdx: newRegion,
          lastScavengeTime: now,
          totalLevelGained: s.totalLevelGained + levels,
          recentLog: logs,
        };
      }

      // Level-up tick
      const tickChance = computeTickChance(s);
      if (Math.random() < tickChance) {
        const newLevel = s.level + 1;
        let logs = [...s.recentLog];
        logs = addLog(logs, `⬆️ Level up! Now Lv.${newLevel}.`);

        // Ticket drop
        const dropChance = computeDropChance(s);
        let newInventory = [...s.inventory];
        if (Math.random() < dropChance) {
          const item = getTicketBoxItem();
          newInventory = [...newInventory, item].slice(-50);
          logs = addLog(logs, `📦 Drop! ${item.name} (${item.rarity})`);
        }

        // Region unlock
        let newRegion = s.currentRegionIdx;
        const nextRegionUnlock = (newRegion + 1) * 1000;
        if (newLevel >= nextRegionUnlock && newRegion < 9) {
          newRegion = s.currentRegionIdx + 1;
          logs = addLog(logs, `🌍 Region unlocked: ${REGIONS[newRegion]?.name}!`);
        }

        // Auto-unlock skills
        const newSkills = [...s.unlockedSkillIds];
        for (const skill of SKILLS) {
          if (newLevel >= skill.unlockLevel && !newSkills.includes(skill.id)) {
            newSkills.push(skill.id);
            logs = addLog(logs, `✨ Skill: ${skill.name}!`);
          }
        }

        s = {
          ...s,
          level: newLevel,
          inventory: newInventory,
          currentRegionIdx: newRegion,
          unlockedSkillIds: newSkills,
          totalLevelGained: s.totalLevelGained + 1,
          recentLog: logs.slice(0, 20),
        };
      }

      return s;
    }

    case "GACHA": {
      const { count } = action;
      if (state.tickets < count) return state;
      const rolls = rollGacha(state, state.bossAllyIds, count);
      const newOwned = { ...state.ownedNpcs };

      for (const roll of rolls) {
        const existing = newOwned[roll.templateId];
        if (existing) {
          newOwned[roll.templateId] = {
            ...existing,
            copies: existing.copies + 1,
            level: Math.min(1000, existing.level + Math.floor(existing.copies / 5) + 1),
          };
        } else {
          newOwned[roll.templateId] = {
            templateId: roll.templateId,
            level: 1,
            copies: 1,
            lastGiftTime: 0,
            isDeployed: false,
            apartmentMood: "content",
          };
        }
      }

      const newNames = rolls
        .filter((r) => !state.ownedNpcs[r.templateId])
        .map((r) => NPC_POOL.find((n) => n.id === r.templateId)?.name ?? "Unknown");
      const dupCount = rolls.filter((r) => !!state.ownedNpcs[r.templateId]).length;
      const logMsg = newNames.length > 0
        ? `🎰 Summoned: ${newNames.slice(0, 2).join(", ")}${newNames.length > 2 ? ` +${newNames.length - 2}` : ""}!`
        : `🎰 ${count}x pull — ${dupCount} dupe(s) leveled!`;

      return {
        ...state,
        tickets: state.tickets - count,
        ownedNpcs: newOwned,
        totalGachaPulls: state.totalGachaPulls + count,
        recentLog: addLog(state.recentLog, logMsg),
      };
    }

    case "EQUIP_ITEM": {
      const { item } = action;
      if (!item.slot) return state;
      const newInv = state.inventory.filter((i) => i !== item);
      const oldEquip = state.equipment[item.slot];
      const newInvWithOld = oldEquip ? [...newInv, oldEquip] : newInv;
      return {
        ...state,
        equipment: { ...state.equipment, [item.slot]: item as EquippedItem },
        inventory: newInvWithOld.slice(-50),
        recentLog: addLog(state.recentLog, `🗡️ Equipped: ${item.name}`),
      };
    }

    case "USE_LEVEL_ITEM": {
      const { item } = action;
      const newInv = state.inventory.filter((i) => i !== item);
      const newLevel = state.level + item.value;
      const newSkills = [...state.unlockedSkillIds];
      for (const skill of SKILLS) {
        if (newLevel >= skill.unlockLevel && !newSkills.includes(skill.id)) {
          newSkills.push(skill.id);
        }
      }
      const newRegion = Math.min(9, Math.floor(newLevel / 1000));
      return {
        ...state,
        level: newLevel,
        inventory: newInv,
        unlockedSkillIds: newSkills,
        currentRegionIdx: newRegion,
        totalLevelGained: state.totalLevelGained + item.value,
        recentLog: addLog(state.recentLog, `⬆️ Used ${item.name}! +${item.value} levels!`),
      };
    }

    case "CLAIM_EVENT": {
      const { activeEvent } = state;
      if (!activeEvent) return state;
      const { rewards } = activeEvent;
      return {
        ...state,
        activeEvent: null,
        tickets: state.tickets + (rewards.tickets ?? 0),
        gold: state.gold + (rewards.gold ?? 0),
        level: state.level + (rewards.levels ?? 0),
        eventHistory: [activeEvent.title, ...state.eventHistory].slice(0, 20),
        recentLog: addLog(state.recentLog, `✅ Claimed: ${activeEvent.title}!`),
      };
    }

    case "COLLECT_RAID": {
      return { ...state, lastRaidResult: null };
    }

    case "FIGHT_BOSS": {
      const { activeBoss } = state;
      if (!activeBoss) return state;
      const { won, levelsLost, becameAlly } = simulateBattle(state, activeBoss);
      let newBossAllyIds = [...state.bossAllyIds];
      let newOwned = { ...state.ownedNpcs };

      if (won && becameAlly && activeBoss.npcTemplateId) {
        if (!newBossAllyIds.includes(activeBoss.npcTemplateId)) {
          newBossAllyIds.push(activeBoss.npcTemplateId);
        }
        if (!newOwned[activeBoss.npcTemplateId]) {
          newOwned[activeBoss.npcTemplateId] = {
            templateId: activeBoss.npcTemplateId,
            level: activeBoss.level,
            copies: 1,
            lastGiftTime: 0,
            isDeployed: false,
            apartmentMood: "wary",
          };
        }
      }

      const goldReward = won ? Math.floor(activeBoss.level * 5 * Math.random() + activeBoss.level * 2) : 0;
      const ticketReward = won ? (Math.random() < 0.3 ? 1 : 0) : 0;

      return {
        ...state,
        activeBoss: null,
        level: Math.max(1, state.level - (won ? 0 : levelsLost)),
        gold: state.gold + goldReward,
        tickets: state.tickets + ticketReward,
        bossAllyIds: newBossAllyIds,
        ownedNpcs: newOwned,
        lastBossResult: { won, levelsLost, becameAlly },
        recentLog: addLog(state.recentLog,
          won
            ? `💀 Boss defeated! +${goldReward} gold${becameAlly ? " | Boss joins!" : ""}${ticketReward > 0 ? " +1 ticket!" : ""}`
            : `💀 Boss won! Lost ${levelsLost} levels.`
        ),
      };
    }

    case "DISMISS_BOSS":
      return { ...state, activeBoss: null };

    case "PRESTIGE": {
      if (state.level < 100) return state;
      const prestigeCount = state.prestige + 1;
      const newMult = 1 + prestigeCount * 0.25;
      const newTickBonus = prestigeCount * 0.002;
      const startGold = 100 * prestigeCount;
      const startTickets = 5 + prestigeCount * 2;
      const startEquip: string[] = [];
      if (prestigeCount >= 3) startEquip.push("body_leather");
      if (prestigeCount >= 5) startEquip.push("weap_bat");
      if (prestigeCount >= 10) startEquip.push("body_armor");

      return {
        ...defaultState,
        prestige: prestigeCount,
        gold: startGold,
        tickets: startTickets,
        upgrades: defaultUpgrades,
        lastScavengeTime: 0,
        prestigeBonus: {
          multiplier: newMult,
          tickBonus: newTickBonus,
          startingGold: startGold,
          startingTickets: startTickets,
          startingEquipment: startEquip,
        },
        ownedNpcs: state.ownedNpcs,
        bossAllyIds: state.bossAllyIds,
        totalLevelGained: state.totalLevelGained,
        totalGachaPulls: state.totalGachaPulls,
        lastTickTime: Date.now(),
        recentLog: [`🌟 Prestige #${prestigeCount}! x${newMult.toFixed(2)} multiplier forever.`],
        initialized: true,
      };
    }

    default:
      return state;
  }
}

const GameContext = createContext<{
  state: GameState;
  dispatch: React.Dispatch<Action>;
} | null>(null);

function loadSave(): GameState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return { ...defaultState, ...parsed, initialized: true };
  } catch {
    return null;
  }
}

function saveGame(state: GameState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {}
}

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, defaultState, () => {
    return loadSave() ?? { ...defaultState, lastTickTime: Date.now() };
  });

  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    const interval = setInterval(() => {
      dispatch({ type: "TICK" });
    }, TICK_INTERVAL);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const saveInterval = setInterval(() => {
      saveGame(stateRef.current);
    }, 5000);
    return () => clearInterval(saveInterval);
  }, []);

  return (
    <GameContext.Provider value={{ state, dispatch }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGame must be used within GameProvider");
  return ctx;
}
