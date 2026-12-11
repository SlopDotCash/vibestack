// spec/game.md, "Story: Explore the dungeon and survive traps and guardians"
// spec/game.md, "Story: Fight guardians, gather supplies and heal"
// spec/game.md, "Story: Unlock the vault to win and submit a leaderboard score"
#[cfg(kani)]
mod audit {
    use examples_rust_game_gen::{
        _machine::SAFE_INT_MAX,
        game::{
            FloorItem, GameState, Guardian, ItemKind, Phase, Role, can_attack, can_move_player,
            can_pickup, can_unlock_vault, can_use_potion, unlock_vault, vault_speed_bonus,
        },
        grid::{Dir, Pos, start_pos, vault_pos},
    };

    fn counter() -> i64 {
        let value: i64 = kani::any();
        kani::assume(0 <= value && value <= SAFE_INT_MAX);
        value
    }

    fn dungeon() -> GameState {
        GameState {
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
        }
    }

    #[kani::proof]
    #[kani::unwind(8)]
    fn vault_counters() {
        let mut state = dungeon();
        let bonus = (250_i128 - 2 * i128::from(state.turn)).max(0);
        let final_score = i128::from(state.score) + i128::from(state.gold) + bonus;
        let next_turn = i128::from(state.turn) + 1;
        let fits = next_turn <= i128::from(SAFE_INT_MAX);
        assert_eq!(i128::from(vault_speed_bonus(state.turn)), bonus);
        assert_eq!(
            can_unlock_vault(&state, Role::Player),
            state.keys >= 1 && fits && final_score <= i128::from(SAFE_INT_MAX)
        );
        if can_unlock_vault(&state, Role::Player) {
            let won = unlock_vault(&state, Role::Player).state;
            assert_eq!(i128::from(won.score), final_score);
            assert_eq!(i128::from(won.turn), next_turn);
            assert_eq!(won.phase, Phase::Won);
        }
        state.player_pos = start_pos();
        assert_eq!(can_use_potion(&state, Role::Player), fits);
        assert_eq!(can_move_player(&state, Dir::Down, Role::Player), fits);
    }

    #[kani::proof]
    #[kani::unwind(8)]
    fn combat_counters() {
        let mut state = dungeon();
        state.player_pos = start_pos();
        let fits = i128::from(state.turn) + 1 <= i128::from(SAFE_INT_MAX);
        let limit = i128::from(SAFE_INT_MAX);
        let score = i128::from(state.score);
        let gold = i128::from(state.gold);
        let slain = kani::any::<bool>();
        state.guardians = vec![Guardian {
            id: 1,
            pos: Pos { x: 1, y: 2 },
            hp: if slain { 3 } else { 4 },
        }];
        assert_eq!(
            can_attack(&state, Dir::Down, Role::Player),
            fits && (!slain || (score + 100 <= limit && gold + 25 <= limit))
        );
    }

    #[kani::proof]
    #[kani::unwind(8)]
    fn pickup_counters() {
        let mut state = dungeon();
        state.player_pos = start_pos();
        let fits = i128::from(state.turn) + 1 <= i128::from(SAFE_INT_MAX);
        let limit = i128::from(SAFE_INT_MAX);
        let score = i128::from(state.score);
        let gold = i128::from(state.gold);
        let item = |id, kind| FloorItem {
            id,
            kind,
            pos: start_pos(),
        };
        state.items = vec![
            item(1, ItemKind::Key),
            item(2, ItemKind::Gold),
            item(3, ItemKind::Potion),
        ];
        assert_eq!(
            can_pickup(&state, Role::Player),
            fits && i128::from(state.keys) + 1 <= limit
                && gold + 50 <= limit
                && score + 110 <= limit
        );
    }
}
