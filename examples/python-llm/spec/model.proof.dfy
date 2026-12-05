// spec/model.md, "Every saved checkpoint step is positive and never ahead of training":
// Unfolding Std.Collections.Seq.Filter on the singleton `[s.stepCount]` proves every
// checkpoint step remains positive and bounded by `s.stepCount`.

lemma saveCheckpoint_ensures(s: ModelState, ckptHash: int, by_: Role)
  ensures (inv(s) ==> canSaveCheckpoint(s, ckptHash, by_) ==> alwaysVocabAndContextBounded(saveCheckpoint(s, ckptHash, by_).state))
  ensures (inv(s) ==> canSaveCheckpoint(s, ckptHash, by_) ==> alwaysPhaseAndStepConsistent(saveCheckpoint(s, ckptHash, by_).state))
  ensures (inv(s) ==> canSaveCheckpoint(s, ckptHash, by_) ==> alwaysLossBounded(saveCheckpoint(s, ckptHash, by_).state))
  ensures (inv(s) ==> canSaveCheckpoint(s, ckptHash, by_) ==> alwaysCheckpointsConsistent(saveCheckpoint(s, ckptHash, by_).state))
  ensures (inv(s) ==> canSaveCheckpoint(s, ckptHash, by_) ==> alwaysPendingAreTelemetry(saveCheckpoint(s, ckptHash, by_).state))
  ensures (inv(s) ==> canSaveCheckpoint(s, ckptHash, by_) ==> alwaysCountersNonNeg(saveCheckpoint(s, ckptHash, by_).state))
  ensures (inv(s) ==> canSaveCheckpoint(s, ckptHash, by_) ==> stepCountMonotonic(s, saveCheckpoint(s, ckptHash, by_).state))
  ensures (inv(s) ==> canSaveCheckpoint(s, ckptHash, by_) ==> stepBestLossNonIncreasing(s, saveCheckpoint(s, ckptHash, by_).state))
  ensures (inv(s) ==> canSaveCheckpoint(s, ckptHash, by_) ==> stepTelemetryQueueOrder(s, "saveCheckpoint", saveCheckpoint(s, ckptHash, by_).state, saveCheckpoint(s, ckptHash, by_).out))
{
  if inv(s) && canSaveCheckpoint(s, ckptHash, by_) {
    reveal Std.Collections.Seq.Filter();
    assert [s.stepCount][1..] == [];
  }
}
