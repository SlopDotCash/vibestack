# Dungeon grid

The static 7×7 floor plan shared by the game state machine and its interfaces.
Coordinates start at `(0, 0)` in the top-left corner and run to `(6, 6)` in the
bottom-right corner.

## Domain

### Coordinates and cardinal directions

Every entity occupies a tile `(x, y)` and moves or strikes in one of the four
cardinal directions.

```quint
type Pos = { x: int, y: int }
type Dir = Up | Down | Left | Right
```

### The board is 7×7 with fixed start, key and vault tiles

The player enters at `(1, 1)`, the Vault Key lies at `(1, 5)`, and the locked
Vault exit stands at `(6, 6)`.

```quint
pure val gridSize = 7
pure val startPos: Pos = { x: 1, y: 1 }
pure val keyPos: Pos = { x: 1, y: 5 }
pure val vaultPos: Pos = { x: 6, y: 6 }
```

### Bounds, walls, spike traps, key and vault predicates

Six stone pillars block movement and break guardian sightlines. Two spike traps
at `(3, 3)` and `(5, 1)` are passable but injure anyone who steps on them.

```quint
pure def inBounds(p: Pos): bool =
  0 <= p.x and p.x < gridSize and 0 <= p.y and p.y < gridSize

pure def isWall(p: Pos): bool =
  (p.x == 2 and p.y == 1)
    or (p.x == 2 and p.y == 2)
    or (p.x == 2 and p.y == 4)
    or (p.x == 4 and p.y == 2)
    or (p.x == 4 and p.y == 4)
    or (p.x == 4 and p.y == 5)

pure def isTrap(p: Pos): bool =
  (p.x == 3 and p.y == 3) or (p.x == 5 and p.y == 1)

pure def isKeyTile(p: Pos): bool = p == keyPos

pure def isVaultTile(p: Pos): bool = p == vaultPos

pure def isPassable(p: Pos): bool = inBounds(p) and not(isWall(p))
```

### Stepping and Manhattan adjacency

```quint
pure def movePos(p: Pos, d: Dir): Pos =
  match d {
    | Up => { x: p.x, y: p.y - 1 }
    | Down => { x: p.x, y: p.y + 1 }
    | Left => { x: p.x - 1, y: p.y }
    | Right => { x: p.x + 1, y: p.y }
  }

pure def absInt(n: int): int = if (n < 0) 0 - n else n

pure def manhattan(a: Pos, b: Pos): int =
  absInt(a.x - b.x) + absInt(a.y - b.y)

pure def adjacent(a: Pos, b: Pos): bool = manhattan(a, b) == 1
```
