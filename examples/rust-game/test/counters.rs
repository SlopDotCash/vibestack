// spec/game.md, "Story: Explore the dungeon and survive traps and guardians"
// spec/game.md, "Story: Fight guardians, gather supplies and heal"
// spec/game.md, "Story: Unlock the vault to win and submit a leaderboard score"
#[cfg(kani)]
mod audit {
    use examples_rust_game_gen::{
        _machine::SAFE_INT_MAX,
        game::{
            GameState, Phase, Role, can_move_player, can_unlock_vault, can_use_potion,
            vault_speed_bonus,
        },
        grid::{Dir, start_pos, vault_pos},
    };

    fn counter() -> i64 {
        let value: i64 = kani::any();
        kani::assume(0 <= value && value <= SAFE_INT_MAX);
        value
    }

    #[kani::proof]
    #[kani::unwind(8)]
    fn vault_counters() {
        let mut state = GameState {
            phase: Phase::Playing,
            player_pos: vault_pos(),
            keys: counter(),
            hp: 9,
            max_hp: 10,
            potions: 1,
            guardians: vec![],
            items: vec![],
            score_submitted: false,
            turn: counter(),
            score: counter(),
            gold: counter(),
        };
        let bonus = (250_i128 - 2 * i128::from(state.turn)).max(0);
        let final_score = i128::from(state.score) + i128::from(state.gold) + bonus;
        let next_turn = i128::from(state.turn) + 1;
        let fits = next_turn <= i128::from(SAFE_INT_MAX);
        assert_eq!(i128::from(vault_speed_bonus(state.turn)), bonus);
        assert_eq!(
            can_unlock_vault(&state, Role::Player),
            state.keys >= 1 && fits && final_score <= i128::from(SAFE_INT_MAX)
        );
        state.player_pos = start_pos();
        assert_eq!(can_use_potion(&state, Role::Player), fits);
        assert_eq!(can_move_player(&state, Dir::Down, Role::Player), fits);
    }
}
