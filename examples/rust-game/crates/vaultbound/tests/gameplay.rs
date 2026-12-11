use std::error::Error;

use examples_rust_game_gen::_machine::{CoreError, SAFE_INT_MAX};
use examples_rust_game_gen::game::{
    self, Event, FloorItem, GameState, Guardian, ItemKind, Phase, Role, SecretLeaderboardToken,
};
use examples_rust_game_gen::grid::{Dir, Pos, start_pos, vault_pos};
use vaultbound::auth::{
    PlayerSender, authenticate_role_name, mint_admin, mint_player, mint_spectator,
};
use vaultbound::engine::VaultboundEngine;
use vaultbound::error::AppError;
use vaultbound::leaderboard_emulate::spawn_loopback;

fn play(player: &PlayerSender, state: &GameState, event: &Event) -> GameState {
    assert!(game::inv(state));
    assert!(game::enabled(state, event, Role::Player), "{event:?}");
    let result = game::step(state, event, Role::Player);
    let accepted = game::accept(state, event, player.sender());
    assert!(matches!(accepted, Ok((out, receipt)) if out == result && receipt.event() == event));
    let next = result.state;
    assert_eq!(next.turn, state.turn + 1);
    assert!(game::inv(&next));
    assert!(game::step_inv(state, &next));
    next
}

fn assert_refused(player: &PlayerSender, state: &GameState, event: &Event) {
    assert!(game::inv(state));
    assert!(!game::enabled(state, event, Role::Player), "{event:?}");
    let result = game::step(state, event, Role::Player);
    assert!(matches!(
        game::accept(state, event, player.sender()),
        Err(CoreError::Rejected)
    ));
    assert_eq!(&result.state, state);
    assert!(result.out.is_empty());
}

fn last_turn(player: &PlayerSender, mut state: GameState, event: &Event) -> GameState {
    state.turn = SAFE_INT_MAX;
    assert_refused(player, &state, event);
    state.turn -= 1;
    play(player, &state, event)
}

// spec/game.md, "Story: Explore the dungeon and survive traps and guardians"
#[test]
fn movement_can_spend_the_last_turn_with_full_counters() {
    let player = mint_player();
    let state = GameState {
        guardians: vec![],
        score: SAFE_INT_MAX,
        gold: SAFE_INT_MAX,
        keys: SAFE_INT_MAX,
        ..game::initial()
    };
    let moved = last_turn(&player, state, &Event::MovePlayer { dir: Dir::Down });
    assert_eq!(moved.player_pos, Pos { x: 1, y: 2 });
    assert_eq!([moved.score, moved.gold, moved.keys], [SAFE_INT_MAX; 3]);
}

// spec/grid.md, "Domain"
// spec/game.md, "Story: Explore the dungeon and survive traps and guardians"
#[tokio::test]
async fn movement_blocks_walls_and_triggers_spike_trap_death() -> Result<(), Box<dyn Error>> {
    let engine = VaultboundEngine::default();
    let player = mint_player();

    let malformed = serde_json::json!({"type":"movePlayer", "dir":"Sideways"});
    assert!(matches!(
        engine.dispatch_raw(&malformed, player.sender()).await,
        Err(AppError::NotAnEvent)
    ));
    assert_eq!(engine.state().await?.turn, 0);
    let wall_err = engine.move_player(&player, Dir::Right).await;
    assert!(matches!(wall_err, Err(AppError::Rejected)));

    let raw = serde_json::json!({"type":"movePlayer", "dir":"Down"});
    let s1 = engine.dispatch_raw(&raw, player.sender()).await?;
    assert_eq!(s1.state.turn, 1);
    let s2 = engine.move_player(&player, Dir::Down).await?;
    assert_eq!(s2.player_pos, Pos { x: 1, y: 3 });

    let mut current = engine.state().await?;
    for _ in 0..24 {
        if current.phase != Phase::Playing {
            break;
        }
        let moved = match engine.move_player(&player, Dir::Right).await {
            Ok(st) => st,
            Err(_) => match engine.move_player(&player, Dir::Down).await {
                Ok(st) => st,
                Err(_) => match engine.move_player(&player, Dir::Up).await {
                    Ok(st) => st,
                    Err(_) => engine.move_player(&player, Dir::Left).await?,
                },
            },
        };
        current = moved;
    }

    assert!(current.turn >= 2);
    assert!(current.hp <= current.max_hp);
    assert_eq!(current.phase == Phase::Lost, current.hp == 0);
    let admin = mint_admin();
    engine.reset_game(&admin).await?;
    for direction in [
        Dir::Down,
        Dir::Down,
        Dir::Up,
        Dir::Up,
        Dir::Up,
        Dir::Right,
        Dir::Right,
        Dir::Right,
        Dir::Down,
        Dir::Right,
        Dir::Down,
        Dir::Up,
        Dir::Right,
    ] {
        engine.move_player(&player, direction).await?;
    }
    let before = engine.state().await?;
    assert_eq!(before.hp, 2);
    assert_eq!(before.phase, Phase::Playing);
    let current = engine.move_player(&player, Dir::Left).await?;
    assert_eq!(current.player_pos, Pos { x: 5, y: 1 });
    assert_eq!(current.phase, Phase::Lost);
    assert_eq!(current.hp, 0);
    assert_eq!(current.turn, before.turn + 1);
    assert!(
        engine
            .log_entries()
            .await
            .iter()
            .any(|entry| entry == "Triggered spike trap and fell")
    );
    assert!(matches!(
        engine.move_player(&player, Dir::Down).await,
        Err(AppError::Rejected)
    ));
    assert_eq!(engine.state().await?, current);
    Ok(())
}

// spec/game.md, "Story: Fight guardians, gather supplies and heal"
#[test]
fn combat_checks_only_the_rewards_for_a_lethal_hit() {
    let player = mint_player();
    let attack = Event::Attack { dir: Dir::Down };
    let target = |hp| Guardian {
        id: 1,
        pos: Pos { x: 1, y: 2 },
        hp,
    };
    let mut state = GameState {
        guardians: vec![target(3)],
        score: SAFE_INT_MAX - 100,
        gold: SAFE_INT_MAX - 25,
        ..game::initial()
    };
    let slain = last_turn(&player, state.clone(), &attack);
    assert!(slain.guardians.is_empty());
    assert_eq!([slain.score, slain.gold], [SAFE_INT_MAX; 2]);

    state.score += 1;
    assert_refused(&player, &state, &attack);
    state.score -= 1;
    state.gold += 1;
    assert_refused(&player, &state, &attack);

    state.guardians = vec![target(4)];
    state.score = SAFE_INT_MAX;
    state.gold = SAFE_INT_MAX;
    let hit = play(&player, &state, &attack);
    assert_eq!(hit.guardians, vec![target(1)]);
    assert_eq!([hit.score, hit.gold], [SAFE_INT_MAX; 2]);
}

// spec/game.md, "Story: Fight guardians, gather supplies and heal"
#[test]
fn pickup_checks_the_combined_gains_of_every_item_on_the_tile() {
    let player = mint_player();
    let item = |id, kind| FloorItem {
        id,
        kind,
        pos: start_pos(),
    };
    let mut state = GameState {
        guardians: vec![],
        items: vec![
            item(1, ItemKind::Key),
            item(2, ItemKind::Key),
            item(3, ItemKind::Gold),
            item(4, ItemKind::Gold),
            item(5, ItemKind::Potion),
        ],
        keys: SAFE_INT_MAX - 2,
        gold: SAFE_INT_MAX - 100,
        score: SAFE_INT_MAX - 210,
        ..game::initial()
    };
    let picked = last_turn(&player, state.clone(), &Event::Pickup);
    assert!(picked.items.is_empty());
    assert_eq!(picked.potions, 1);
    assert_eq!([picked.keys, picked.gold, picked.score], [SAFE_INT_MAX; 3]);

    state.keys += 1;
    assert_refused(&player, &state, &Event::Pickup);
    state.keys -= 1;
    state.gold += 1;
    assert_refused(&player, &state, &Event::Pickup);
    state.gold -= 1;
    state.score += 1;
    assert_refused(&player, &state, &Event::Pickup);

    state.items = vec![item(1, ItemKind::Potion)];
    state.keys = SAFE_INT_MAX;
    state.gold = SAFE_INT_MAX;
    state.score = SAFE_INT_MAX - 10;
    let potion = play(&player, &state, &Event::Pickup);
    assert_eq!([potion.keys, potion.gold, potion.score], [SAFE_INT_MAX; 3]);
    let healed = last_turn(&player, GameState { hp: 5, ..potion }, &Event::UsePotion);
    assert_eq!((healed.hp, healed.potions), (9, 0));
    assert_eq!([healed.keys, healed.gold, healed.score], [SAFE_INT_MAX; 3]);
}

// spec/game.md, "Story: Fight guardians, gather supplies and heal"
#[tokio::test]
async fn combat_slays_guardian_and_potions_heal_within_bounds() -> Result<(), Box<dyn Error>> {
    let engine = VaultboundEngine::default();
    let player = mint_player();

    engine.move_player(&player, Dir::Up).await?;
    let facing_guardian = engine.move_player(&player, Dir::Right).await?;
    assert_eq!(facing_guardian.player_pos, Pos { x: 2, y: 0 });
    let initial_guardians = facing_guardian.guardians.len();

    let after_hit1 = engine.attack(&player, Dir::Right).await?;
    assert!(after_hit1.hp < after_hit1.max_hp);
    let after_slay = engine.attack(&player, Dir::Right).await?;
    assert_eq!(after_slay.guardians.len(), initial_guardians - 1);
    assert!(after_slay.score >= 100);
    assert!(after_slay.gold >= 25);

    engine.move_player(&player, Dir::Right).await?;
    let on_potion = engine.move_player(&player, Dir::Down).await?;
    assert_eq!(on_potion.player_pos, Pos { x: 3, y: 1 });
    let after_pickup = engine.pickup(&player).await?;
    assert_eq!(after_pickup.potions, 1);

    let hp_before_heal = after_pickup.hp;
    let healed = engine.use_potion(&player).await?;
    assert_eq!(healed.potions, 0);
    assert!(healed.hp > hp_before_heal);
    assert!(healed.hp <= healed.max_hp);
    Ok(())
}

// spec/game.md, "Story: Unlock the vault to win and submit a leaderboard score"
#[test]
fn unlocking_checks_the_final_score_and_only_doubles_early_turns() {
    let player = mint_player();
    let mut state = GameState {
        player_pos: vault_pos(),
        keys: 1,
        guardians: vec![],
        score: SAFE_INT_MAX,
        ..game::initial()
    };
    let won = last_turn(&player, state.clone(), &Event::UnlockVault);
    assert_eq!(won.phase, Phase::Won);
    assert_eq!(won.score, SAFE_INT_MAX);

    state.gold = 3;
    for (turn, bonus) in [(124, 2), (125, 0), (1_i64 << 52, 0)] {
        state.turn = turn;
        state.score = SAFE_INT_MAX - state.gold - bonus;
        let won = play(&player, &state, &Event::UnlockVault);
        assert_eq!(won.phase, Phase::Won);
        assert_eq!(won.score, SAFE_INT_MAX);
        state.score += 1;
        assert_refused(&player, &state, &Event::UnlockVault);
    }
    state.turn = 124;
    state.score = 0;
    state.gold = SAFE_INT_MAX;
    assert_refused(&player, &state, &Event::UnlockVault);
}

// spec/game.md, "Story: Unlock the vault to win and submit a leaderboard score"
#[tokio::test]
async fn win_run_unlocks_vault_and_submits_score_to_emulated_leaderboard()
-> Result<(), Box<dyn Error>> {
    let emulator = spawn_loopback().await?;
    let engine = VaultboundEngine::with_leaderboard_url(
        emulator.base_url.clone(),
        Some(String::from("test-win-ns")),
    );
    let player = mint_player();

    for _ in 0..4 {
        engine.move_player(&player, Dir::Down).await?;
    }
    let after_key = engine.pickup(&player).await?;
    assert_eq!(after_key.keys, 1);

    engine.move_player(&player, Dir::Down).await?;
    for _ in 0..5 {
        engine.move_player(&player, Dir::Right).await?;
    }

    let won = engine.unlock_vault(&player).await?;
    assert_eq!(won.phase, Phase::Won);
    assert_eq!(won.player_pos, Pos { x: 6, y: 6 });
    assert!(won.hp > 0);
    assert!(!won.score_submitted);

    let token: SecretLeaderboardToken = serde_json::from_value(serde_json::json!("secret-lb-key"))?;
    let debug_redacted = format!("{token:?}");
    assert_eq!(debug_redacted, "<Secret:SecretLeaderboardToken>");
    assert!(!debug_redacted.contains("secret-lb-key"));

    let (submitted, receipt_opt) = engine.submit_score(&player, token).await?;
    assert!(submitted.score_submitted);
    let receipt = receipt_opt.ok_or("expected leaderboard receipt")?;
    assert!(receipt.accepted);
    assert_eq!(receipt.rank, 1);
    assert_eq!(receipt.total_entries, 1);

    let token2: SecretLeaderboardToken =
        serde_json::from_value(serde_json::json!("secret-lb-key"))?;
    let dup = engine.submit_score(&player, token2).await;
    assert!(matches!(dup, Err(AppError::Rejected)));

    emulator.stop();
    Ok(())
}

// spec/game.md, "Story: Reset the run as admin and preserve turn monotonicity"
#[tokio::test]
async fn spectator_is_refused_and_only_admin_resets_terminal_run() -> Result<(), Box<dyn Error>> {
    let engine = VaultboundEngine::default();
    let player = mint_player();
    let spectator = mint_spectator();
    let admin = mint_admin();

    let spec_res = engine
        .dispatch_event(&Event::MovePlayer { dir: Dir::Down }, spectator.sender())
        .await;
    assert!(matches!(spec_res, Err(AppError::Rejected)));

    let player_principal = authenticate_role_name("player")?;
    assert!(matches!(
        player_principal.as_admin(),
        Err(AppError::Forbidden { role: "Player", .. })
    ));
    let spectator_principal = authenticate_role_name("spectator")?;
    assert!(matches!(
        spectator_principal.as_player(),
        Err(AppError::Forbidden {
            role: "Spectator",
            ..
        })
    ));

    let s1 = engine.move_player(&player, Dir::Down).await?;
    assert_eq!(s1.turn, 1);

    let player_reset = engine
        .dispatch_event(&Event::ResetGame, player.sender())
        .await;
    assert!(matches!(player_reset, Err(AppError::Rejected)));

    let reset = engine.reset_game(&admin).await?;
    assert_eq!(reset.turn, 0);
    assert_eq!(reset.player_pos, Pos { x: 1, y: 1 });
    assert_eq!(reset.phase, Phase::Playing);
    assert_eq!(reset.hp, 10);

    assert_eq!(*spectator.role(), Role::Spectator);
    Ok(())
}
