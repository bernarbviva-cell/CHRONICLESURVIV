import type { GameState, Boss, GameEvent, Item, OwnedNpc, NpcTemplate } from "./types";
import { SKILLS, ITEMS, NPC_POOL, EVENT_TEMPLATES, BOSS_NAMES, DUNGEONS } from "./data";

export const TICK_INTERVAL = 1000;
export const BASE_LEVEL_CHANCE = 1 / 200;
export const BASE_DROP_CHANCE = 8 / 100;
export const SCAVENGE_COOLDOWN_BASE = 20000; // 20s auto-scavenge base, reduced by pack tier

export const UPGRADE_COSTS: Record<string, number[]> = {
  survivorEdge:    [25,   75,   200],
  scavengerPack:   [50,   150,  400],
  lookoutPost:     [40,   120,  300],
  goldVault:       [30,   90,   250],
  raidEfficiency:  [60,   180,  500],
  allyBond:        [45,   135,  350],
  bossHunter:      [35,   100,  280],
  rallyPoint:      [25,   70,   200],
};

export function computeTickChance(state: GameState): number {
  let bonus = 0;
  for (const skillId of state.unlockedSkillIds) {
    const skill = SKILLS.find((s) => s.id === skillId);
    if (skill?.effect.tickBonus) bonus += skill.effect.tickBonus;
  }
  const prestigeBonus = state.prestigeBonus.tickBonus;
  const upgradeBonus = (state.upgrades?.survivorEdge ?? 0) * 0.00002; // nerfed 1/10
  return Math.min(BASE_LEVEL_CHANCE * (1 + bonus) + prestigeBonus + upgradeBonus, 0.5);
}

export function computeDropChance(state: GameState): number {
  let bonus = 0;
  for (const skillId of state.unlockedSkillIds) {
    const skill = SKILLS.find((s) => s.id === skillId);
    if (skill?.effect.dropBonus) bonus += skill.effect.dropBonus;
  }
  const upgradeBonus = (state.upgrades?.lookoutPost ?? 0) * 0.005; // nerfed 1/10
  return Math.min(BASE_DROP_CHANCE * (1 + bonus) + upgradeBonus, 0.9);
}

export function computeScavengeCooldown(state: GameState): number {
  // Each pack tier shaves 2s off (nerfed from 5s)
  return Math.max(8000, SCAVENGE_COOLDOWN_BASE - (state.upgrades?.scavengerPack ?? 0) * 2000);
}

export function computeScavengeRewards(state: GameState): { levels: number; gold: number; tickets: number } {
  const packMult = 1 + (state.upgrades?.scavengerPack ?? 0) * 0.02; // nerfed 1/10
  const gold = Math.floor((3 + Math.random() * 7) * packMult * state.prestigeBonus.multiplier);
  const tickets = Math.random() < 0.15 + (state.upgrades?.scavengerPack ?? 0) * 0.02 ? 1 : 0;
  return { levels: 1, gold, tickets };
}

export function computeRaidDuration(state: GameState, baseDuration: number): number {
  const eff = 1 - (state.upgrades?.raidEfficiency ?? 0) * 0.1;
  return Math.max(5000, Math.floor(baseDuration * eff));
}

export function computeAllyBondMult(state: GameState): number {
  return [1, 1.2, 1.5, 2.0][state.upgrades?.allyBond ?? 0] ?? 1;
}

export function computePlayerStats(state: GameState) {
  let atk = state.level * 2;
  let def = state.level * 1.5;
  let spd = state.level + 10;
  let hp = state.level * 10 + 100;

  for (const slot of ["head", "body", "weapon", "accessory"] as const) {
    const eq = state.equipment[slot];
    if (eq?.stats) {
      atk += eq.stats.atk ?? 0;
      def += eq.stats.def ?? 0;
      spd += eq.stats.spd ?? 0;
      hp += eq.stats.hp ?? 0;
    }
  }

  atk = Math.floor(atk * state.prestigeBonus.multiplier);
  def = Math.floor(def * state.prestigeBonus.multiplier);
  hp = Math.floor(hp * state.prestigeBonus.multiplier);

  return { atk, def, spd, hp };
}

export function getRandomItem(rarity?: string): Item {
  const pool = rarity
    ? ITEMS.filter((i) => i.rarity === rarity)
    : ITEMS;
  const candidates = pool.length > 0 ? pool : ITEMS;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

export function getTicketBoxItem(): Item {
  const roll = Math.random();
  let rarity: string;
  if (roll < 0.01) rarity = "legendary";
  else if (roll < 0.05) rarity = "epic";
  else if (roll < 0.20) rarity = "rare";
  else if (roll < 0.50) rarity = "uncommon";
  else rarity = "common";
  return getRandomItem(rarity);
}

export function getSkillsAvailableToUnlock(state: GameState): string[] {
  const available: string[] = [];
  for (const skill of SKILLS) {
    if (state.level >= skill.unlockLevel && !state.unlockedSkillIds.includes(skill.id)) {
      available.push(skill.id);
    }
  }
  return available;
}

export function generateBoss(playerLevel: number): Boss {
  const diff = Math.floor(Math.random() * 91) + 10;
  const sign = Math.random() < 0.5 ? 1 : -1;
  const rawLevel = Math.max(1, playerLevel + sign * diff);
  const bossLevel = rawLevel;
  const name = BOSS_NAMES[Math.floor(Math.random() * BOSS_NAMES.length)];
  const mult = 1 + bossLevel * 0.1;
  const canBecomeAlly = Math.random() < 0.3;
  const allyNpcIdx = Math.floor(Math.random() * NPC_POOL.length);

  return {
    id: `boss_${Date.now()}`,
    name,
    level: bossLevel,
    hp: Math.floor(bossLevel * 10 * mult),
    maxHp: Math.floor(bossLevel * 10 * mult),
    atk: Math.floor(bossLevel * 2.5 * mult),
    def: Math.floor(bossLevel * 1.5 * mult),
    spd: bossLevel + 5,
    canBecomeAlly,
    allyChance: 0.05,
    npcTemplateId: canBecomeAlly ? NPC_POOL[allyNpcIdx].id : undefined,
    spawnedAt: Date.now(),
  };
}

export function simulateBattle(state: GameState, boss: Boss): {
  won: boolean;
  levelsLost: number;
  becameAlly: boolean;
  rounds: string[];
} {
  const player = computePlayerStats(state);

  let bossResist = 0;
  for (const skillId of state.unlockedSkillIds) {
    const skill = SKILLS.find((s) => s.id === skillId);
    if (skill?.effect.bossResist) bossResist += skill.effect.bossResist;
  }

  const effectiveBossAtk = Math.floor(boss.atk * (1 - bossResist));
  const playerDps = Math.max(1, player.atk - boss.def / 2);
  const bossDps = Math.max(1, effectiveBossAtk - player.def / 2);
  const playerSpdAdv = player.spd > boss.spd ? 1.2 : 0.8;
  const rounds: string[] = [];

  let pHp = player.hp;
  let bHp = boss.hp;
  let round = 0;

  while (pHp > 0 && bHp > 0 && round < 20) {
    round++;
    const pDmg = Math.floor(playerDps * playerSpdAdv * (0.85 + Math.random() * 0.3));
    const bDmg = Math.floor(bossDps * (0.85 + Math.random() * 0.3));
    bHp -= pDmg;
    pHp -= bDmg;
    rounds.push(`Round ${round}: You deal ${pDmg} dmg. Boss deals ${bDmg} dmg.`);
    if (bHp <= 0) break;
    if (pHp <= 0) break;
  }

  const won = bHp <= 0 || (round >= 20 && bHp < boss.maxHp * 0.3);
  let levelsLost = 0;
  let becameAlly = false;

  if (!won) {
    const levelDiff = Math.abs(boss.level - state.level);
    levelsLost = Math.max(1, Math.floor(levelDiff * 0.1 + 1));
  } else {
    if (boss.canBecomeAlly && boss.npcTemplateId) {
      becameAlly = Math.random() < boss.allyChance;
    }
  }

  return { won, levelsLost, becameAlly, rounds };
}

export function getAllyGiftChance(npc: OwnedNpc, rarity: string): number {
  const rarityMult: Record<string, number> = {
    common: 1,
    uncommon: 2,
    rare: 4,
    epic: 8,
    legendary: 16,
  };
  const base = npc.level / 10_000_000;
  return base * (rarityMult[rarity] ?? 1);
}

export function getRandomEvent(): GameEvent {
  const tmpl = EVENT_TEMPLATES[Math.floor(Math.random() * EVENT_TEMPLATES.length)];
  return {
    ...tmpl,
    startedAt: Date.now(),
    duration: tmpl.duration,
    rewards: { ...tmpl.rewards },
  };
}

export function getGachaRoll(): string {
  const roll = Math.random();
  if (roll < 0.01) return "legendary";
  if (roll < 0.05) return "epic";
  if (roll < 0.20) return "rare";
  if (roll < 0.50) return "uncommon";
  return "common";
}

export function rollGacha(
  state: GameState,
  bossAllyIds: string[],
  count: number = 1
): Array<{ templateId: string; rarity: string; isNew: boolean; isDuplicate: boolean }> {
  const results = [];
  const allNpcs = [...NPC_POOL];
  const bossNpcs = bossAllyIds
    .map((id) => NPC_POOL.find((n) => n.id === id))
    .filter(Boolean);

  for (let i = 0; i < count; i++) {
    const rarity = getGachaRoll();
    const bossPoolRoll = bossNpcs.length > 0 && Math.random() < 0.1;
    let pool = bossPoolRoll
      ? bossNpcs.filter((n) => n!.rarity === rarity || rarity === "legendary")
      : allNpcs.filter((n) => n.rarity === rarity);

    if (pool.length === 0) pool = allNpcs;
    const template = pool[Math.floor(Math.random() * pool.length)] as NpcTemplate | undefined;
    if (!template) continue;
    const owned = state.ownedNpcs[template.id];
    results.push({
      templateId: template.id,
      rarity: template.rarity,
      isNew: !owned,
      isDuplicate: !!owned,
    });
  }

  return results;
}

export function getAvailableDungeons(state: GameState) {
  const unlockedRegion = state.currentRegionIdx;
  const unlockedRegionIds = ["r0","r1","r2","r3","r4","r5","r6","r7","r8","r9"].slice(0, unlockedRegion + 1);
  return DUNGEONS.filter(
    (d) => unlockedRegionIds.includes(d.regionId) && state.level >= d.minLevel
  );
}

export function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toString();
}

export function formatChance(chance: number): string {
  if (chance >= 0.01) return `${(chance * 100).toFixed(2)}%`;
  if (chance >= 0.0001) return `${(chance * 100).toFixed(4)}%`;
  return `1 in ${Math.round(1 / chance).toLocaleString()}`;
}
