# spec/model.md, "Story: Save and load verified checkpoints"
def checkpoint_hash(prefix: int) -> int:
    # @ ensures 1 <= result <= 2_000_000_000
    # @ ensures not (0 <= prefix < 2_000_000_000) or result == prefix + 1
    return (prefix % 2_000_000_000) + 1
