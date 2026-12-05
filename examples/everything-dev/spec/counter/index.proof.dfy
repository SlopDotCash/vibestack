// spec/counter/index.md, "The counter value is never negative"
// spec/counter/index.md, "Total updates are never negative and increase monotonically across every transition"
lemma increment_ensures(s: State, amount: int, by_: Role)
  ensures (inv(s) ==> canIncrement(s, amount, by_) ==> alwaysNonNegative(increment(s, amount, by_)))
  ensures (inv(s) ==> canIncrement(s, amount, by_) ==> alwaysUpdatesNonNegative(increment(s, amount, by_)))
  ensures (inv(s) ==> canIncrement(s, amount, by_) ==> stepUpdatesMonotonic(s, increment(s, amount, by_)))
{
  if inv(s) && canIncrement(s, amount, by_) {
    var after := increment(s, amount, by_);
    assert after.value == s.value + amount;
    assert after.value >= 0;
    assert after.totalUpdates == s.totalUpdates + 1;
    assert after.totalUpdates >= s.totalUpdates;
  }
}

lemma decrement_ensures(s: State, amount: int, by_: Role)
  ensures (inv(s) ==> canDecrement(s, amount, by_) ==> alwaysNonNegative(decrement(s, amount, by_)))
  ensures (inv(s) ==> canDecrement(s, amount, by_) ==> alwaysUpdatesNonNegative(decrement(s, amount, by_)))
  ensures (inv(s) ==> canDecrement(s, amount, by_) ==> stepUpdatesMonotonic(s, decrement(s, amount, by_)))
{
  if inv(s) && canDecrement(s, amount, by_) {
    var after := decrement(s, amount, by_);
    assert after.value == s.value - amount;
    assert after.value >= 0;
    assert after.totalUpdates == s.totalUpdates + 1;
    assert after.totalUpdates >= s.totalUpdates;
  }
}

lemma reset_ensures(s: State, by_: Role)
  ensures (inv(s) ==> canReset(s, by_) ==> alwaysNonNegative(reset(s, by_)))
  ensures (inv(s) ==> canReset(s, by_) ==> alwaysUpdatesNonNegative(reset(s, by_)))
  ensures (inv(s) ==> canReset(s, by_) ==> stepUpdatesMonotonic(s, reset(s, by_)))
{
  if inv(s) && canReset(s, by_) {
    var after := reset(s, by_);
    assert after.value == 0;
    assert after.totalUpdates == s.totalUpdates + 1;
    assert after.totalUpdates >= s.totalUpdates;
  }
}

lemma initialHolds_ensures()
  ensures inv(initialHolds())
{
  assert initialHolds() == State(0, 0);
}
