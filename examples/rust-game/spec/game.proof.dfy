// Direct Dafny proof for Vaultbound (spec/game.md).
// Proves all 7 always* invariants and 2 step* invariants across initial state
// and every transition, including collision-free guardian pursuit and combat.

lemma FilterUniqueIdCountOne(p: Guardian -> bool, gs: seq<Guardian>, i: int)
  requires 0 <= i < |gs|
  requires forall j :: 0 <= j < |gs| && j != i ==> gs[j].id != gs[i].id
  requires forall o :: p(o) == (o.id == gs[i].id)
  ensures |ProofLib.Filter(p, gs)| == 1
{
  ProofLib.FilterOne(p, gs, i);
}

lemma GuardiansValidBridge(s: GameState)
  ensures alwaysGuardiansValid(s) == !(exists g :: g in s.guardians && !(((((grid_isPassable(g.pos) && (g.hp > 0)) && (g.pos != s.playerPos)) && (|ProofLib.Filter((o: Guardian) => (o.id == g.id), s.guardians)| == 1)) && !((exists o :: o in s.guardians && !(((o.id == g.id) || (o.pos != g.pos))))))))
{ }

lemma GuardiansValidToOk(s: GameState)
  requires alwaysGuardiansValid(s)
  ensures forall i :: 0 <= i < |s.guardians| ==> grid_isPassable(s.guardians[i].pos) && s.guardians[i].hp > 0 && s.guardians[i].pos != s.playerPos
  ensures forall i, j :: 0 <= i < |s.guardians| && 0 <= j < |s.guardians| && i != j ==> s.guardians[i].id != s.guardians[j].id
  ensures forall i, j :: 0 <= i < |s.guardians| && 0 <= j < |s.guardians| && i != j ==> s.guardians[i].pos != s.guardians[j].pos
{
  var gs := s.guardians;
  var key := (o: Guardian) => o.id;
  forall i | 0 <= i < |gs|
    ensures grid_isPassable(gs[i].pos) && gs[i].hp > 0 && gs[i].pos != s.playerPos
    ensures forall j :: 0 <= j < |gs| && j != i ==> gs[j].id != gs[i].id
  {
    assert gs[i] in gs;
    var p := (o: Guardian) => (o.id == gs[i].id);
    assert |ProofLib.Filter(p, gs)| == 1;
    ProofLib.FilterCountOneIffUnique(p, gs, key, i);
  }
  forall i, j | 0 <= i < |gs| && 0 <= j < |gs| && i != j
    ensures gs[i].pos != gs[j].pos
  {
    assert gs[i] in gs && gs[j] in gs;
    assert gs[i].id != gs[j].id;
  }
}

lemma GuardiansOkToValid(s: GameState)
  requires forall i :: 0 <= i < |s.guardians| ==> grid_isPassable(s.guardians[i].pos) && s.guardians[i].hp > 0 && s.guardians[i].pos != s.playerPos
  requires forall i, j :: 0 <= i < |s.guardians| && 0 <= j < |s.guardians| && i != j ==> s.guardians[i].id != s.guardians[j].id
  requires forall i, j :: 0 <= i < |s.guardians| && 0 <= j < |s.guardians| && i != j ==> s.guardians[i].pos != s.guardians[j].pos
  ensures alwaysGuardiansValid(s)
{
  GuardiansValidBridge(s);
  var gs := s.guardians;
  forall g, p: Guardian -> bool | g in gs && (forall o :: p(o) == (o.id == g.id))
    ensures |ProofLib.Filter(p, gs)| == 1
  {
    var i :| 0 <= i < |gs| && gs[i] == g;
    FilterUniqueIdCountOne(p, gs, i);
  }
  forall g | g in gs
    ensures grid_isPassable(g.pos) && g.hp > 0 && g.pos != s.playerPos
    ensures !(exists o :: o in gs && !((o.id == g.id) || (o.pos != g.pos)))
  {
    var i :| 0 <= i < |gs| && gs[i] == g;
    forall o | o in gs
      ensures o.id == g.id || o.pos != g.pos
    {
      var j :| 0 <= j < |gs| && gs[j] == o;
      if j != i {
        assert gs[j].pos != gs[i].pos;
      }
    }
  }
}

lemma AdvanceGuardiansPreserves(gs: seq<Guardian>, target: grid_Pos)
  requires forall i :: 0 <= i < |gs| ==> grid_isPassable(gs[i].pos) && gs[i].hp > 0 && gs[i].pos != target
  requires forall i, j :: 0 <= i < |gs| && 0 <= j < |gs| && i != j ==> gs[i].id != gs[j].id
  requires forall i, j :: 0 <= i < |gs| && 0 <= j < |gs| && i != j ==> gs[i].pos != gs[j].pos
  ensures forall i :: 0 <= i < |advanceGuardians(gs, target)| ==> grid_isPassable(advanceGuardians(gs, target)[i].pos) && advanceGuardians(gs, target)[i].hp > 0 && advanceGuardians(gs, target)[i].pos != target
  ensures forall i, j :: 0 <= i < |advanceGuardians(gs, target)| && 0 <= j < |advanceGuardians(gs, target)| && i != j ==> advanceGuardians(gs, target)[i].id != advanceGuardians(gs, target)[j].id
  ensures forall i, j :: 0 <= i < |advanceGuardians(gs, target)| && 0 <= j < |advanceGuardians(gs, target)| && i != j ==> advanceGuardians(gs, target)[i].pos != advanceGuardians(gs, target)[j].pos
{
  var after := advanceGuardians(gs, target);
  assert |after| == |gs|;
  forall i | 0 <= i < |after|
    ensures after[i].id == gs[i].id
    ensures grid_isPassable(after[i].pos) && after[i].hp > 0 && after[i].pos != target
  {
    assert after[i] == advanceOneGuardian(gs[i], target, gs);
  }
  forall i, j | 0 <= i < |after| && 0 <= j < |after| && i != j
    ensures after[i].pos != after[j].pos
  {
    assert gs[i] in gs && gs[j] in gs;
    assert gs[i].id != gs[j].id;
    var ci := desiredGuardianPos(gs[i], target);
    var cj := desiredGuardianPos(gs[j], target);
    var mi := guardianMayEnter(gs[i], ci, target, gs);
    var mj := guardianMayEnter(gs[j], cj, target, gs);
    assert after[i].pos == (if mi then ci else gs[i].pos);
    assert after[j].pos == (if mj then cj else gs[j].pos);
    if mi && mj {
      if ci == cj {
        if gs[i].id < gs[j].id {
          assert !((gs[i].id < gs[j].id) && (desiredGuardianPos(gs[i], target) == cj));
        } else {
          assert gs[j].id < gs[i].id;
          assert !((gs[j].id < gs[i].id) && (desiredGuardianPos(gs[j], target) == ci));
        }
      }
    } else if mi && !mj {
      assert !(gs[j].pos == ci);
    } else if !mi && mj {
      assert !(gs[i].pos == cj);
    }
  }
}

lemma ResolveEnemyTurnPreserves(baseHp: int, s: GameState, gs: seq<Guardian>, p: grid_Pos, log: seq<Effect>)
  requires forall i :: 0 <= i < |gs| ==> grid_isPassable(gs[i].pos) && gs[i].hp > 0 && gs[i].pos != p
  requires forall i, j :: 0 <= i < |gs| && 0 <= j < |gs| && i != j ==> gs[i].id != gs[j].id
  requires forall i, j :: 0 <= i < |gs| && 0 <= j < |gs| && i != j ==> gs[i].pos != gs[j].pos
  ensures alwaysGuardiansValid(resolveEnemyTurn(baseHp, s, gs, p, log).state)
{
  var after := resolveEnemyTurn(baseHp, s, gs, p, log).state;
  var dmg := adjacentGuardianHits(gs, p) * guardianDamage;
  var rawHp := baseHp - dmg;
  var nextHp := if rawHp <= 0 then 0 else rawHp;
  if nextHp == 0 {
    assert after.guardians == gs && after.playerPos == p;
    GuardiansOkToValid(after);
  } else {
    AdvanceGuardiansPreserves(gs, p);
    assert after.guardians == advanceGuardians(gs, p) && after.playerPos == p;
    GuardiansOkToValid(after);
  }
}

lemma AttackGuardiansOk(gs: seq<Guardian>, target: grid_Pos, p: grid_Pos, damaged: seq<Guardian>, alive: Guardian -> bool)
  requires forall i :: 0 <= i < |gs| ==> grid_isPassable(gs[i].pos) && gs[i].hp > 0 && gs[i].pos != p
  requires forall i, j :: 0 <= i < |gs| && 0 <= j < |gs| && i != j ==> gs[i].id != gs[j].id
  requires forall i, j :: 0 <= i < |gs| && 0 <= j < |gs| && i != j ==> gs[i].pos != gs[j].pos
  requires |damaged| == |gs|
  requires forall i :: 0 <= i < |gs| ==> damaged[i] == (if gs[i].pos == target then gs[i].(hp := gs[i].hp - attackDamage) else gs[i])
  requires forall g :: alive(g) == (g.hp > 0)
  ensures var surviving := ProofLib.Filter(alive, damaged);
          (forall i :: 0 <= i < |surviving| ==> grid_isPassable(surviving[i].pos) && surviving[i].hp > 0 && surviving[i].pos != p)
          && (forall i, j :: 0 <= i < |surviving| && 0 <= j < |surviving| && i != j ==> surviving[i].id != surviving[j].id)
          && (forall i, j :: 0 <= i < |surviving| && 0 <= j < |surviving| && i != j ==> surviving[i].pos != surviving[j].pos)
{
  var key := (g: Guardian) => g.id;
  assert ProofLib.DistinctBy(damaged, key) by {
    forall i, j | 0 <= i < |damaged| && 0 <= j < |damaged| && i != j ensures damaged[i].id != damaged[j].id {
      assert damaged[i].id == gs[i].id && damaged[j].id == gs[j].id;
    }
  }
  var surviving := ProofLib.Filter(alive, damaged);
  ProofLib.FilterKeepsDistinctBy(alive, damaged, key);
  ProofLib.FilterSubset(alive, damaged);
  forall i | 0 <= i < |surviving|
    ensures grid_isPassable(surviving[i].pos) && surviving[i].hp > 0 && surviving[i].pos != p
  {
    ProofLib.FilterMember(alive, damaged, surviving[i]);
    var k :| 0 <= k < |damaged| && damaged[k] == surviving[i];
    assert damaged[k].pos == gs[k].pos;
  }
  forall i, j | 0 <= i < |surviving| && 0 <= j < |surviving| && i != j
    ensures surviving[i].pos != surviving[j].pos
  {
    assert surviving[i].id != surviving[j].id;
    ProofLib.FilterMember(alive, damaged, surviving[i]);
    ProofLib.FilterMember(alive, damaged, surviving[j]);
    var ki :| 0 <= ki < |damaged| && damaged[ki] == surviving[i];
    var kj :| 0 <= kj < |damaged| && damaged[kj] == surviving[j];
    assert ki != kj;
    assert damaged[ki].pos == gs[ki].pos && damaged[kj].pos == gs[kj].pos;
  }
}

lemma InitialGuardiansOk()
  ensures alwaysGuardiansValid(initial)
{
  GuardiansOkToValid(initial);
}

lemma initialHolds_ensures()
  ensures inv(initialHolds())
{
  InitialGuardiansOk();
}

lemma resetGame_ensures(s: GameState, by_: Role)
  ensures (inv(s) ==> canResetGame(s, by_) ==> alwaysPlayerOnPassableTile(resetGame(s, by_)))
  ensures (inv(s) ==> canResetGame(s, by_) ==> alwaysHpWithinBounds(resetGame(s, by_)))
  ensures (inv(s) ==> canResetGame(s, by_) ==> alwaysLostIffZeroHp(resetGame(s, by_)))
  ensures (inv(s) ==> canResetGame(s, by_) ==> alwaysGuardiansValid(resetGame(s, by_)))
  ensures (inv(s) ==> canResetGame(s, by_) ==> alwaysCountersBounded(resetGame(s, by_)))
  ensures (inv(s) ==> canResetGame(s, by_) ==> alwaysWonRequiresKeyAndVault(resetGame(s, by_)))
  ensures (inv(s) ==> canResetGame(s, by_) ==> alwaysSubmittedOnlyWhenWon(resetGame(s, by_)))
  ensures (inv(s) ==> canResetGame(s, by_) ==> stepTurnMonotonic(s, resetGame(s, by_)))
  ensures (inv(s) ==> canResetGame(s, by_) ==> stepTerminalImmobility(s, resetGame(s, by_)))
{
  if inv(s) && canResetGame(s, by_) {
    InitialGuardiansOk();
  }
}

lemma movePlayer_ensures(s: GameState, dir: grid_Dir, by_: Role)
  ensures (inv(s) ==> canMovePlayer(s, dir, by_) ==> alwaysPlayerOnPassableTile(movePlayer(s, dir, by_).state))
  ensures (inv(s) ==> canMovePlayer(s, dir, by_) ==> alwaysHpWithinBounds(movePlayer(s, dir, by_).state))
  ensures (inv(s) ==> canMovePlayer(s, dir, by_) ==> alwaysLostIffZeroHp(movePlayer(s, dir, by_).state))
  ensures (inv(s) ==> canMovePlayer(s, dir, by_) ==> alwaysGuardiansValid(movePlayer(s, dir, by_).state))
  ensures (inv(s) ==> canMovePlayer(s, dir, by_) ==> alwaysCountersBounded(movePlayer(s, dir, by_).state))
  ensures (inv(s) ==> canMovePlayer(s, dir, by_) ==> alwaysWonRequiresKeyAndVault(movePlayer(s, dir, by_).state))
  ensures (inv(s) ==> canMovePlayer(s, dir, by_) ==> alwaysSubmittedOnlyWhenWon(movePlayer(s, dir, by_).state))
  ensures (inv(s) ==> canMovePlayer(s, dir, by_) ==> stepTurnMonotonic(s, movePlayer(s, dir, by_).state))
  ensures (inv(s) ==> canMovePlayer(s, dir, by_) ==> stepTerminalImmobility(s, movePlayer(s, dir, by_).state))
{
  if inv(s) && canMovePlayer(s, dir, by_) {
    GuardiansValidToOk(s);
    var target := grid_movePos(s.playerPos, dir);
    assert forall i :: 0 <= i < |s.guardians| ==> s.guardians[i].pos != target by {
      forall i | 0 <= i < |s.guardians| ensures s.guardians[i].pos != target {
        assert s.guardians[i] in s.guardians;
      }
    }
    var trapHit := if grid_isTrap(target) then trapDamage else 0;
    var hpAfterTrap := if s.hp <= trapHit then 0 else s.hp - trapHit;
    if hpAfterTrap == 0 {
      var after := movePlayer(s, dir, by_).state;
      assert after.guardians == s.guardians && after.playerPos == target;
      GuardiansOkToValid(after);
    } else {
      var log := if trapHit > 0 then [CombatLog("Triggered spike trap")] else [];
      ResolveEnemyTurnPreserves(hpAfterTrap, s, s.guardians, target, log);
    }
  }
}

lemma AttackBridge(s: GameState, dir: grid_Dir, by_: Role)
  ensures var target := grid_movePos(s.playerPos, dir);
          var damaged := (var s_map := s.guardians; seq(|s_map|, i_map requires 0 <= i_map < |s_map| => var g := s_map[i_map]; (if (g.pos == target) then g.(hp := (g.hp - attackDamage)) else g)));
          var surviving := ProofLib.Filter((g: Guardian) => (g.hp > 0), damaged);
          var slain := |s.guardians| - |surviving|;
          var updated := s.(score := (s.score + (slain * 100)), gold := (s.gold + (slain * 25)));
          var msg := if slain > 0 then "Guardian slain" else "Struck guardian";
          attack(s, dir, by_) == resolveEnemyTurn(updated.hp, updated, surviving, updated.playerPos, [CombatLog(msg)])
{ }

lemma attack_ensures(s: GameState, dir: grid_Dir, by_: Role)
  ensures (inv(s) ==> canAttack(s, dir, by_) ==> alwaysPlayerOnPassableTile(attack(s, dir, by_).state))
  ensures (inv(s) ==> canAttack(s, dir, by_) ==> alwaysHpWithinBounds(attack(s, dir, by_).state))
  ensures (inv(s) ==> canAttack(s, dir, by_) ==> alwaysLostIffZeroHp(attack(s, dir, by_).state))
  ensures (inv(s) ==> canAttack(s, dir, by_) ==> alwaysGuardiansValid(attack(s, dir, by_).state))
  ensures (inv(s) ==> canAttack(s, dir, by_) ==> alwaysCountersBounded(attack(s, dir, by_).state))
  ensures (inv(s) ==> canAttack(s, dir, by_) ==> alwaysWonRequiresKeyAndVault(attack(s, dir, by_).state))
  ensures (inv(s) ==> canAttack(s, dir, by_) ==> alwaysSubmittedOnlyWhenWon(attack(s, dir, by_).state))
  ensures (inv(s) ==> canAttack(s, dir, by_) ==> stepTurnMonotonic(s, attack(s, dir, by_).state))
  ensures (inv(s) ==> canAttack(s, dir, by_) ==> stepTerminalImmobility(s, attack(s, dir, by_).state))
{
  if inv(s) && canAttack(s, dir, by_) {
    GuardiansValidToOk(s);
    AttackBridge(s, dir, by_);
    var target := grid_movePos(s.playerPos, dir);
    var damaged := (var s_map := s.guardians; seq(|s_map|, i_map requires 0 <= i_map < |s_map| => var g := s_map[i_map]; (if (g.pos == target) then g.(hp := (g.hp - attackDamage)) else g)));
    var alive := (g: Guardian) => (g.hp > 0);
    ProofLib.FilterSamePredicate(alive, (g: Guardian) => (g.hp > 0), damaged);
    AttackGuardiansOk(s.guardians, target, s.playerPos, damaged, (g: Guardian) => (g.hp > 0));
    var surviving := ProofLib.Filter((g: Guardian) => (g.hp > 0), damaged);
    var slain := |s.guardians| - |surviving|;
    var updated := s.(score := (s.score + (slain * 100)), gold := (s.gold + (slain * 25)));
    var msg := if slain > 0 then "Guardian slain" else "Struck guardian";
    assert attack(s, dir, by_) == resolveEnemyTurn(updated.hp, updated, surviving, updated.playerPos, [CombatLog(msg)]);
    ResolveEnemyTurnPreserves(updated.hp, updated, surviving, updated.playerPos, [CombatLog(msg)]);
  }
}

lemma pickup_ensures(s: GameState, by_: Role)
  ensures (inv(s) ==> canPickup(s, by_) ==> alwaysPlayerOnPassableTile(pickup(s, by_).state))
  ensures (inv(s) ==> canPickup(s, by_) ==> alwaysHpWithinBounds(pickup(s, by_).state))
  ensures (inv(s) ==> canPickup(s, by_) ==> alwaysLostIffZeroHp(pickup(s, by_).state))
  ensures (inv(s) ==> canPickup(s, by_) ==> alwaysGuardiansValid(pickup(s, by_).state))
  ensures (inv(s) ==> canPickup(s, by_) ==> alwaysCountersBounded(pickup(s, by_).state))
  ensures (inv(s) ==> canPickup(s, by_) ==> alwaysWonRequiresKeyAndVault(pickup(s, by_).state))
  ensures (inv(s) ==> canPickup(s, by_) ==> alwaysSubmittedOnlyWhenWon(pickup(s, by_).state))
  ensures (inv(s) ==> canPickup(s, by_) ==> stepTurnMonotonic(s, pickup(s, by_).state))
  ensures (inv(s) ==> canPickup(s, by_) ==> stepTerminalImmobility(s, pickup(s, by_).state))
{
  if inv(s) && canPickup(s, by_) {
    GuardiansValidToOk(s);
    var here := Std.Collections.Seq.Filter((it: FloorItem) => (it.pos == s.playerPos), s.items);
    var k := |Std.Collections.Seq.Filter((it: FloorItem) => it.kind.Key?, here)|;
    var g := |Std.Collections.Seq.Filter((it: FloorItem) => it.kind.Gold?, here)|;
    var p := |Std.Collections.Seq.Filter((it: FloorItem) => it.kind.Potion?, here)|;
    var nextPotions := if s.potions + p > maxPotions then maxPotions else s.potions + p;
    var gainedScore := k * 50 + g * 50 + p * 10;
    var updated := s.(
      keys := s.keys + k,
      potions := nextPotions,
      gold := s.gold + g * 50,
      score := s.score + gainedScore,
      items := Std.Collections.Seq.Filter((it: FloorItem) => (it.pos != s.playerPos), s.items)
    );
    ResolveEnemyTurnPreserves(updated.hp, updated, updated.guardians, updated.playerPos, [CombatLog("Picked up item")]);
  }
}

lemma usePotion_ensures(s: GameState, by_: Role)
  ensures (inv(s) ==> canUsePotion(s, by_) ==> alwaysPlayerOnPassableTile(usePotion(s, by_).state))
  ensures (inv(s) ==> canUsePotion(s, by_) ==> alwaysHpWithinBounds(usePotion(s, by_).state))
  ensures (inv(s) ==> canUsePotion(s, by_) ==> alwaysLostIffZeroHp(usePotion(s, by_).state))
  ensures (inv(s) ==> canUsePotion(s, by_) ==> alwaysGuardiansValid(usePotion(s, by_).state))
  ensures (inv(s) ==> canUsePotion(s, by_) ==> alwaysCountersBounded(usePotion(s, by_).state))
  ensures (inv(s) ==> canUsePotion(s, by_) ==> alwaysWonRequiresKeyAndVault(usePotion(s, by_).state))
  ensures (inv(s) ==> canUsePotion(s, by_) ==> alwaysSubmittedOnlyWhenWon(usePotion(s, by_).state))
  ensures (inv(s) ==> canUsePotion(s, by_) ==> stepTurnMonotonic(s, usePotion(s, by_).state))
  ensures (inv(s) ==> canUsePotion(s, by_) ==> stepTerminalImmobility(s, usePotion(s, by_).state))
{
  if inv(s) && canUsePotion(s, by_) {
    GuardiansValidToOk(s);
    var healed := if s.hp + potionHeal > s.maxHp then s.maxHp else s.hp + potionHeal;
    var updated := s.(potions := s.potions - 1);
    ResolveEnemyTurnPreserves(healed, updated, updated.guardians, updated.playerPos, [CombatLog("Drank healing potion")]);
  }
}
