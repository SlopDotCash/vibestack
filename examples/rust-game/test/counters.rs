// spec/game.md, "Story: Explore the dungeon and survive traps and guardians"
// spec/game.md, "Story: Fight guardians, gather supplies and heal"
// spec/game.md, "Story: Unlock the vault to win and submit a leaderboard score"
// spec/game.md, "Story: Reset the run as admin and preserve turn monotonicity"
#[cfg(kani)]
mod audit {
    use examples_rust_game_gen::{
        _machine::SAFE_INT_MAX,
        game::{
            Effect, Event, FloorItem, GameState, Guardian, ItemKind, Phase, Role,
            SecretLeaderboardToken, can_attack, can_move_player, can_pickup, can_unlock_vault,
            can_use_potion, enabled, initial, inv, prove_step_case, step_inv, vault_speed_bonus,
        },
        grid::{Dir, Pos, start_pos, vault_pos},
    };

    use serde::Deserialize;

    fn check(s: &GameState, event: Event, role: Role, allowed: bool) -> GameState {
        assert!(inv(s));
        let result = prove_step_case(s, &event, role, allowed);
        assert!(inv(&result.state));
        assert!(step_inv(s, &result.state));
        if !allowed {
            assert!(result.state == *s && result.out.is_empty());
        }
        result.state
    }

    fn counter() -> i64 {
        const {
            assert!(SAFE_INT_MAX == (1_i64 << 53) - 1);
        }
        kani::any::<i64>() & SAFE_INT_MAX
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
        let allowed = state.keys >= 1 && fits && final_score <= i128::from(SAFE_INT_MAX);
        assert_eq!(can_unlock_vault(&state, Role::Player), allowed);
        let won = check(&state, Event::UnlockVault, Role::Player, allowed);
        if allowed {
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
    fn health_and_movement() {
        let mut state = dungeon();
        state.player_pos = start_pos();
        let fits = state.turn < SAFE_INT_MAX;
        let moved = check(
            &state,
            Event::MovePlayer { dir: Dir::Down },
            Role::Player,
            fits,
        );
        let healed = check(&state, Event::UsePotion, Role::Player, fits);
        if fits {
            assert!(moved.turn == state.turn + 1 && moved.player_pos == Pos { x: 1, y: 2 });
            assert!(
                healed.turn == state.turn + 1 && healed.hp == state.max_hp && healed.potions == 0
            );
        }
    }

    #[kani::proof]
    #[kani::unwind(4)]
    fn combat_counters() {
        combat(true, None);
    }

    #[kani::proof]
    #[kani::unwind(4)]
    fn surviving_guardian() {
        combat(false, Some(true));
    }

    #[kani::proof]
    #[kani::unwind(4)]
    fn surviving_guardian_refused() {
        combat(false, Some(false));
    }

    fn combat(slain: bool, branch: Option<bool>) {
        let mut state = dungeon();
        state.player_pos = start_pos();
        if branch == Some(false) {
            state.turn = SAFE_INT_MAX;
        }
        let fits = i128::from(state.turn) + 1 <= i128::from(SAFE_INT_MAX);
        let limit = i128::from(SAFE_INT_MAX);
        let score = i128::from(state.score);
        let gold = i128::from(state.gold);
        let fits = fits && (!slain || (score + 100 <= limit && gold + 25 <= limit));
        let allowed = branch.unwrap_or(fits);
        kani::assume(fits == allowed);
        state.guardians = vec![Guardian {
            id: 1,
            pos: Pos { x: 1, y: 2 },
            hp: if slain { 3 } else { 4 },
        }];
        assert_eq!(can_attack(&state, Dir::Down, Role::Player), allowed);
        let hit = check(
            &state,
            Event::Attack { dir: Dir::Down },
            Role::Player,
            allowed,
        );
        if allowed {
            assert!(hit.turn == state.turn + 1);
            assert!(hit.score == state.score + if slain { 100 } else { 0 });
            assert!(hit.gold == state.gold + if slain { 25 } else { 0 });
        }
    }

    #[kani::proof]
    #[kani::unwind(4)]
    fn pickup_counters() {
        let (state, fits) = pickup_state();
        assert_eq!(can_pickup(&state, Role::Player), fits);
    }

    #[kani::proof]
    #[kani::unwind(4)]
    fn pickup_accepted() {
        check_pickup(true);
    }

    #[kani::proof]
    #[kani::unwind(4)]
    fn pickup_refused() {
        check_pickup(false);
    }

    fn pickup_state() -> (GameState, bool) {
        let mut state = dungeon();
        state.player_pos = start_pos();
        let fits = i128::from(state.turn) + 1 <= i128::from(SAFE_INT_MAX);
        let limit = i128::from(SAFE_INT_MAX);
        let score = i128::from(state.score);
        let gold = i128::from(state.gold);
        let fits = fits
            && i128::from(state.keys) + 1 <= limit
            && gold + 50 <= limit
            && score + 110 <= limit;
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
        (state, fits)
    }

    fn check_pickup(allowed: bool) {
        let (state, fits) = pickup_state();
        kani::assume(fits == allowed);
        let next = check(&state, Event::Pickup, Role::Player, allowed);
        if allowed {
            assert!(next.turn == state.turn + 1 && next.keys == state.keys + 1);
            assert!(next.score == state.score + 110 && next.gold == state.gold + 50);
            assert!(next.items.is_empty() && next.potions == 2);
        }
    }

    #[kani::proof]
    #[kani::unwind(8)]
    fn reset_and_initial() {
        let state = dungeon();
        let reset = check(&state, Event::ResetGame, Role::Admin, true);
        assert!(reset == initial());
        check(&state, Event::ResetGame, Role::Player, false);
        check(&state, Event::ResetGame, Role::Spectator, false);
    }

    fn submission(already_submitted: bool) -> (GameState, Event) {
        let mut state = dungeon();
        state.phase = Phase::Won;
        state.score_submitted = already_submitted;
        kani::assume(state.keys >= 1);
        let value = serde::de::value::StringDeserializer::<serde::de::value::Error>::new(
            String::from("test"),
        );
        let parsed = SecretLeaderboardToken::deserialize(value);
        assert!(parsed.is_ok());
        let Ok(token) = parsed else { unreachable!() };
        (state, Event::SubmitScore { token })
    }

    #[kani::proof]
    #[kani::unwind(8)]
    fn submit_once() {
        let (mut state, event) = submission(false);
        let Event::SubmitScore { token } = &event else {
            unreachable!()
        };
        assert!(inv(&state) && enabled(&state, &event, Role::Player));
        let submitted = prove_step_case(&state, &event, Role::Player, true);
        assert!(
            matches!(submitted.out.as_slice(), [Effect::SubmitScore{score, gold, turns, token: sent}]
            if *score == state.score && *gold == state.gold && *turns == state.turn && sent == token)
        );
        assert!(
            submitted.state.score_submitted
                && inv(&submitted.state)
                && step_inv(&state, &submitted.state)
        );
        state.score_submitted = true;
        assert!(submitted.state == state);
    }

    #[kani::proof]
    #[kani::unwind(8)]
    fn submit_again() {
        let (state, event) = submission(true);
        check(&state, event, Role::Player, false);
    }
}
