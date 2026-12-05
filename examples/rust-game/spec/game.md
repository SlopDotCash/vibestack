# Vaultbound game

The turn-based dungeon state machine. A **Player** navigates the 7×7 vault,
collects the Vault Key, gold and healing potions, fights or outmaneuvers two
patrolling Guardians, unlocks the Vault exit to win, and optionally submits
their winning score to an external leaderboard using a secret token. A
**Spectator** may only observe the board, and only an **Admin** may reset a run.

## Domain

### Roles, phases, items, guardians and effects

Every state transition carries who sent it (`Player`, `Spectator`, or `Admin`).
Gameplay transitions emit `CombatLog` entries and, on victory leaderboard
submission, a `SubmitScore` effect carrying a secret `SecretLeaderboardToken`.

```quint
import grid.* from "./grid"

type Role = Player | Spectator | Admin
type Phase = Playing | Won | Lost
type ItemKind = Key | Potion | Gold
type FloorItem = { id: int, kind: ItemKind, pos: Pos }
type Guardian = { id: int, pos: Pos, hp: int }
type SecretLeaderboardToken = str

type Effect =
  | SubmitScore({ score: int, gold: int, turns: int, token: SecretLeaderboardToken })
  | CombatLog({ message: str })

type GameState = {
  phase: Phase,
  turn: int,
  playerPos: Pos,
  hp: int,
  maxHp: int,
  keys: int,
  potions: int,
  gold: int,
  score: int,
  guardians: List[Guardian],
  items: List[FloorItem],
  scoreSubmitted: bool,
}

type StepOut = { state: GameState, out: List[Effect] }
```

### Constants and initial dungeon state

The player starts at `(1, 1)` with `10` HP, facing two Guardians and four floor
items (one Key, two Potions, and one Gold stash).

```quint
pure val maxHpConst = 10
pure val maxPotions = 4
pure val attackDamage = 3
pure val guardianDamage = 2
pure val trapDamage = 2
pure val potionHeal = 4

pure val initial: GameState = {
  phase: Playing,
  turn: 0,
  playerPos: startPos,
  hp: maxHpConst,
  maxHp: maxHpConst,
  keys: 0,
  potions: 0,
  gold: 0,
  score: 0,
  guardians: List(
    { id: 1, pos: { x: 3, y: 2 }, hp: 4 },
    { id: 2, pos: { x: 5, y: 4 }, hp: 5 }
  ),
  items: List(
    { id: 1, kind: Key, pos: keyPos },
    { id: 2, kind: Potion, pos: { x: 3, y: 1 } },
    { id: 3, kind: Potion, pos: { x: 5, y: 3 } },
    { id: 4, kind: Gold, pos: { x: 5, y: 5 } }
  ),
  scoreSubmitted: false,
}
```

### What the simulator tries

```quint
pure val dirValues = Set(Up, Down, Left, Right)
pure val byValues = Set(Player, Spectator, Admin)
pure val tokenValues = Set("lb-token-alpha")
```

### Guardian pursuit and enemy turn resolution

After every player action during play, any Guardian adjacent to the player
strikes for 2 damage. If the player survives, non-adjacent Guardians step one
tile closer along the horizontal or vertical axis whenever that tile is
passable, unoccupied, and unclaimed by a lower-id Guardian.

```quint
pure def guardianAt(gs: List[Guardian], p: Pos): bool =
  gs.some(g => g.pos == p)

pure def desiredGuardianPos(g: Guardian, target: Pos): Pos =
  val dx =
    if (target.x > g.pos.x) { x: g.pos.x + 1, y: g.pos.y }
    else if (target.x < g.pos.x) { x: g.pos.x - 1, y: g.pos.y }
    else g.pos
  val dy =
    if (target.y > g.pos.y) { x: g.pos.x, y: g.pos.y + 1 }
    else if (target.y < g.pos.y) { x: g.pos.x, y: g.pos.y - 1 }
    else g.pos
  if (adjacent(g.pos, target)) g.pos
  else if (dx != g.pos and isPassable(dx)) dx
  else if (dy != g.pos and isPassable(dy)) dy
  else g.pos

pure def guardianMayEnter(g: Guardian, cand: Pos, target: Pos, gs: List[Guardian]): bool =
  cand != g.pos
    and isPassable(cand)
    and cand != target
    and not(gs.some(o => o.pos == cand))
    and not(gs.some(o => o.id < g.id and desiredGuardianPos(o, target) == cand))

pure def advanceOneGuardian(g: Guardian, target: Pos, gs: List[Guardian]): Guardian =
  val cand = desiredGuardianPos(g, target)
  if (guardianMayEnter(g, cand, target, gs)) { ...g, pos: cand } else g

pure def advanceGuardians(gs: List[Guardian], target: Pos): List[Guardian] =
  gs.listMap(g => advanceOneGuardian(g, target, gs))

pure def adjacentGuardianHits(gs: List[Guardian], p: Pos): int =
  gs.select(g => adjacent(g.pos, p)).length()

pure def resolveEnemyTurn(baseHp: int, s: GameState, gs: List[Guardian], p: Pos, log: List[Effect]): StepOut =
  val dmg = adjacentGuardianHits(gs, p) * guardianDamage
  val rawHp = baseHp - dmg
  val nextHp = if (rawHp <= 0) 0 else rawHp
  if (nextHp == 0)
    {
      state: { ...s, playerPos: p, hp: 0, phase: Lost, turn: s.turn + 1, guardians: gs },
      out: log.append(CombatLog({ message: "Defeated in the vault" })),
    }
  else
    {
      state: { ...s, playerPos: p, hp: nextHp, phase: Playing, turn: s.turn + 1, guardians: advanceGuardians(gs, p) },
      out: if (dmg > 0) log.append(CombatLog({ message: "Guardian struck player" })) else log,
    }
```

## Story: Explore the dungeon and survive traps and guardians

> As a player, I want to move across passable tiles of the 7×7 vault, avoid
> walls and spike traps, and survive guardian pursuit so I can navigate toward
> the key and exit.

### A player moves one passable, unoccupied tile per turn and triggers spike traps

Only `Player` may move, and only while `phase == Playing`. Walls, out-of-bounds
coordinates, and tiles occupied by a Guardian are refused. Stepping on a spike
trap deals 2 damage before Guardians act; reaching 0 HP immediately loses the
run.

```quint
pure def canMovePlayer(s: GameState, dir: Dir, by: Role): bool =
  by == Player
    and s.phase == Playing
    and isPassable(movePos(s.playerPos, dir))
    and not(guardianAt(s.guardians, movePos(s.playerPos, dir)))

pure def movePlayer(s: GameState, dir: Dir, by: Role): StepOut =
  val target = movePos(s.playerPos, dir)
  val trapHit = if (isTrap(target)) trapDamage else 0
  val hpAfterTrap = if (s.hp <= trapHit) 0 else s.hp - trapHit
  val log = if (trapHit > 0) List(CombatLog({ message: "Triggered spike trap" })) else List()
  if (hpAfterTrap == 0)
    {
      state: { ...s, playerPos: target, hp: 0, phase: Lost, turn: s.turn + 1 },
      out: List(CombatLog({ message: "Triggered spike trap and fell" })),
    }
  else
    resolveEnemyTurn(hpAfterTrap, s, s.guardians, target, log)
```

### The player is always in bounds and never on a wall

```quint
pure def alwaysPlayerOnPassableTile(s: GameState): bool =
  isPassable(s.playerPos)
```

### Health stays within bounds and Lost holds if and only if health is zero

```quint
pure def alwaysHpWithinBounds(s: GameState): bool =
  0 <= s.hp and s.hp <= s.maxHp and s.maxHp == maxHpConst

pure def alwaysLostIffZeroHp(s: GameState): bool =
  (s.phase == Lost) == (s.hp == 0)
```

### Every living guardian stays on a distinct passable tile away from the player

```quint
pure def alwaysGuardiansValid(s: GameState): bool =
  s.guardians.every(g =>
    isPassable(g.pos)
      and g.hp > 0
      and g.pos != s.playerPos
      and s.guardians.select(o => o.id == g.id).length() == 1
      and s.guardians.every(o => o.id == g.id or o.pos != g.pos)
  )
```

### A player can fall in combat or on traps

```quint
pure def sometimesLost(s: GameState): bool = s.phase == Lost
```

## Story: Fight guardians, gather supplies and heal

> As a player, I want to strike adjacent guardians, pick up the key, gold and
> potions on my tile, and drink potions to recover HP so I can survive combat.

### Attacking strikes an adjacent guardian and rewards slaying it

Only `Player` may attack while `phase == Playing`, targeting a cardinal neighbor
that holds a Guardian. Dealing 3 damage removes any Guardian whose HP drops to
zero or below, awarding +100 score and +25 gold before surviving Guardians act.

```quint
pure def canAttack(s: GameState, dir: Dir, by: Role): bool =
  by == Player
    and s.phase == Playing
    and guardianAt(s.guardians, movePos(s.playerPos, dir))

pure def attack(s: GameState, dir: Dir, by: Role): StepOut =
  val target = movePos(s.playerPos, dir)
  val damaged = s.guardians.listMap(g => if (g.pos == target) { ...g, hp: g.hp - attackDamage } else g)
  val surviving = damaged.select(g => g.hp > 0)
  val slain = s.guardians.length() - surviving.length()
  val updated = {
    ...s,
    score: s.score + slain * 100,
    gold: s.gold + slain * 25,
  }
  val msg = if (slain > 0) "Guardian slain" else "Struck guardian"
  resolveEnemyTurn(updated.hp, updated, surviving, updated.playerPos, List(CombatLog({ message: msg })))
```

### Picking up collects items on the player's current tile

```quint
pure def canPickup(s: GameState, by: Role): bool =
  by == Player
    and s.phase == Playing
    and s.items.some(it => it.pos == s.playerPos and (it.kind != Potion or s.potions < maxPotions))

pure def pickup(s: GameState, by: Role): StepOut =
  val here = s.items.select(it => it.pos == s.playerPos)
  val gainedKeys = here.select(it => it.kind == Key).length()
  val gainedGoldItems = here.select(it => it.kind == Gold).length()
  val gainedPotions = here.select(it => it.kind == Potion).length()
  val nextPotions = if (s.potions + gainedPotions > maxPotions) maxPotions else s.potions + gainedPotions
  val gainedScore = gainedKeys * 50 + gainedGoldItems * 50 + gainedPotions * 10
  val updated = {
    ...s,
    keys: s.keys + gainedKeys,
    potions: nextPotions,
    gold: s.gold + gainedGoldItems * 50,
    score: s.score + gainedScore,
    items: s.items.select(it => it.pos != s.playerPos),
  }
  resolveEnemyTurn(updated.hp, updated, updated.guardians, updated.playerPos, List(CombatLog({ message: "Picked up item" })))
```

### Drinking a potion heals up to max HP and consumes one potion

```quint
pure def canUsePotion(s: GameState, by: Role): bool =
  by == Player and s.phase == Playing and s.potions > 0 and s.hp < s.maxHp

pure def usePotion(s: GameState, by: Role): StepOut =
  val healed = if (s.hp + potionHeal > s.maxHp) s.maxHp else s.hp + potionHeal
  val updated = { ...s, potions: s.potions - 1 }
  resolveEnemyTurn(healed, updated, updated.guardians, updated.playerPos, List(CombatLog({ message: "Drank healing potion" })))
```

### Inventory counters, score and turn stay non-negative and bounded

```quint
pure def alwaysCountersBounded(s: GameState): bool =
  s.keys >= 0
    and s.potions >= 0
    and s.potions <= maxPotions
    and s.gold >= 0
    and s.score >= 0
    and s.turn >= 0
```

### The key can be collected and a guardian can be slain

```quint
pure def sometimesHasKey(s: GameState): bool = s.keys >= 1

pure def sometimesGuardianSlain(s: GameState): bool =
  s.guardians.length() < initial.guardians.length()
```

## Story: Unlock the vault to win and submit a leaderboard score

> As a player, I want to unlock the vault once I reach `(6, 6)` with a key so I
> win the run, and then submit my score to the leaderboard without ever leaking
> my leaderboard API token in game state or logs.

### Unlocking the vault requires standing on the vault tile with at least one key

```quint
pure def canUnlockVault(s: GameState, by: Role): bool =
  by == Player
    and s.phase == Playing
    and isVaultTile(s.playerPos)
    and s.keys >= 1

pure def unlockVault(s: GameState, by: Role): StepOut =
  val speedBonus = if (250 > s.turn * 2) 250 - s.turn * 2 else 0
  {
    state: {
      ...s,
      phase: Won,
      turn: s.turn + 1,
      score: s.score + speedBonus + s.gold,
    },
    out: List(CombatLog({ message: "Vault unlocked" })),
  }
```

### Victory always requires a key, the vault tile and positive health

```quint
pure def alwaysWonRequiresKeyAndVault(s: GameState): bool =
  s.phase != Won or (s.keys >= 1 and isVaultTile(s.playerPos) and s.hp > 0)
```

### Winning scores can be submitted once using a secret leaderboard token

`declassifyToLeaderboard` is the sole boundary through which the secret token
leaves the model, restricted by policy lint to `egress.rs`.

```quint
pure def canSubmitScore(s: GameState, by: Role): bool =
  by == Player and s.phase == Won and not(s.scoreSubmitted)

pure def submitScore(s: GameState, token: SecretLeaderboardToken, by: Role): StepOut =
  {
    state: { ...s, scoreSubmitted: true },
    out: List(SubmitScore({ score: s.score, gold: s.gold, turns: s.turn, token: token })),
  }

pure def declassifyToLeaderboard(t: SecretLeaderboardToken): str = t
```

### A score is submitted only after winning

```quint
pure def alwaysSubmittedOnlyWhenWon(s: GameState): bool =
  not(s.scoreSubmitted) or s.phase == Won
```

### Victory and leaderboard submission are reachable

```quint
pure def sometimesWon(s: GameState): bool = s.phase == Won

pure def sometimesScoreSubmitted(s: GameState): bool = s.scoreSubmitted

pure val eval_witness_sometimesWon = (
  ("movePlayer", Down, Player),
  ("movePlayer", Down, Player),
  ("movePlayer", Down, Player),
  ("movePlayer", Down, Player),
  ("pickup", Player),
  ("movePlayer", Down, Player),
  ("movePlayer", Right, Player),
  ("movePlayer", Right, Player),
  ("movePlayer", Right, Player),
  ("movePlayer", Right, Player),
  ("movePlayer", Right, Player),
  ("unlockVault", Player)
)

pure val eval_witness_sometimesScoreSubmitted = (
  ("movePlayer", Down, Player),
  ("movePlayer", Down, Player),
  ("movePlayer", Down, Player),
  ("movePlayer", Down, Player),
  ("pickup", Player),
  ("movePlayer", Down, Player),
  ("movePlayer", Right, Player),
  ("movePlayer", Right, Player),
  ("movePlayer", Right, Player),
  ("movePlayer", Right, Player),
  ("movePlayer", Right, Player),
  ("unlockVault", Player),
  ("submitScore", "lb-token-alpha", Player)
)
```

## Story: Reset the run as admin and preserve turn monotonicity

> As an administrator or spectator, I want only admins to reset a run and
> completed runs to stay frozen so spectators cannot interfere and finished
> outcomes cannot drift.

### Only an admin may reset the dungeon to its initial state

```quint
pure def canResetGame(s: GameState, by: Role): bool =
  by == Admin

pure def resetGame(s: GameState, by: Role): GameState =
  initial
```

### Turns never move backward during play and terminal runs stay frozen until reset

```quint
pure def stepTurnMonotonic(before: GameState, after: GameState): bool =
  after.turn == 0 or after.turn >= before.turn

pure def stepTerminalImmobility(before: GameState, after: GameState): bool =
  before.phase == Playing
    or after.turn == 0
    or (
      after.playerPos == before.playerPos
        and after.hp == before.hp
        and after.phase == before.phase
    )
```

## Story: Control and observe the dungeon over HTTP

> As a web or CLI client, I want dedicated HTTP endpoints for reading state and
> invoking each admitted action so spectators are limited to read-only access
> and role rules match the routes.

### Reading the dungeon state is open to all roles

```quint
import endpoint.* from "./kinds/endpoint"

pure val readGameRoute: Endpoint = {
  method: Get,
  path: "/api/game",
  does: "",
  as: "",
  machine: reflected,
}
```

### Gameplay actions are exposed as POST routes admitted for the Player role

```quint
pure val moveRoute: Endpoint = {
  method: Post,
  path: "/api/game/move",
  does: "movePlayer",
  as: senderName(Player),
  machine: reflected,
}

pure val attackRoute: Endpoint = {
  method: Post,
  path: "/api/game/attack",
  does: "attack",
  as: senderName(Player),
  machine: reflected,
}

pure val pickupRoute: Endpoint = {
  method: Post,
  path: "/api/game/pickup",
  does: "pickup",
  as: senderName(Player),
  machine: reflected,
}

pure val potionRoute: Endpoint = {
  method: Post,
  path: "/api/game/potion",
  does: "usePotion",
  as: senderName(Player),
  machine: reflected,
}

pure val unlockRoute: Endpoint = {
  method: Post,
  path: "/api/game/unlock",
  does: "unlockVault",
  as: senderName(Player),
  machine: reflected,
}

pure val submitScoreRoute: Endpoint = {
  method: Post,
  path: "/api/game/leaderboard",
  does: "submitScore",
  as: senderName(Player),
  machine: reflected,
}
```

### Resetting the dungeon is exposed as a POST route admitted only for Admin

```quint
pure val resetRoute: Endpoint = {
  method: Post,
  path: "/api/game/reset",
  does: "resetGame",
  as: senderName(Admin),
  machine: reflected,
}
```
