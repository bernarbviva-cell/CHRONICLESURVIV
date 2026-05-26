# After the End — Idle Survivor

A post-apocalyptic idle/incremental game where you passively grow in power, summon allies, fight bosses, explore regions, and prestige for permanent bonuses.

## Run & Operate

- `pnpm --filter @workspace/idle-survivor run dev` — run the game (served at `/`)
- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind CSS
- State: React Context + useReducer + localStorage persistence
- No backend required — all game state is client-side

## Where things live

- `artifacts/idle-survivor/src/game/types.ts` — all TypeScript types
- `artifacts/idle-survivor/src/game/data.ts` — 1000 NPCs, skills, items, regions, dungeons, events
- `artifacts/idle-survivor/src/game/engine.ts` — pure game logic (tick, combat, gacha)
- `artifacts/idle-survivor/src/game/store.tsx` — React context + reducer + localStorage save/load
- `artifacts/idle-survivor/src/App.tsx` — bottom nav layout, tab routing
- `artifacts/idle-survivor/src/pages/` — page components for each tab

## Architecture decisions

- All game state stored in localStorage under `idle_survivor_save_v4`, saved every 5 seconds
- 1000 NPCs are generated deterministically via seeded random (no runtime cost)
- Game loop runs via `setInterval` at 1000ms; each tick rolls probability checks
- `defaultState` is NOT exported from store.tsx to maintain React Fast Refresh HMR compatibility
- Dynamic imports (require()) avoided — all data imported statically at module level

## Product

6-tab mobile-first idle game:
1. **Survivor** — main idle view, level display, equipment, inventory, skills, activity log
2. **Summon** — gacha with 1x/10x pulls, 5 rarity tiers, 1000 unique NPCs + boss ally pool
3. **Allies** — roster view with rarity filter, apartment view showing daily lives
4. **Battle** — boss encounters (auto-combat), level loss on defeat, boss-to-ally conversion
5. **World** — region map (10 regions every 1000 levels), dungeon raids with ally deployment
6. **Prestige** — rebirth at Lv.100+, permanent multipliers, better starting gear each run

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Run `pnpm --filter @workspace/idle-survivor run typecheck` to verify types; don't use `build` (it needs PORT env var)
- The NPC pool of 1000 is generated once at module load — do not move to async
- Boss allies are stored in `bossAllyIds[]` and have a 10% chance to appear in the gacha pool
