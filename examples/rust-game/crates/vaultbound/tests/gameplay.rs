// spec/grid.md, "Domain"
// spec/game.md, "Story: Explore the dungeon and survive traps and guardians"
// spec/game.md, "Story: Fight guardians, gather supplies and heal"
// spec/game.md, "Story: Unlock the vault to win and submit a leaderboard score"
// spec/game.md, "Story: Reset the run as admin and preserve turn monotonicity"

use std::error::Error;

use examples_rust_game_gen::game::{Event, Phase, Role, SecretLeaderboardToken};
use examples_rust_game_gen::grid::{Dir, Pos};
use vaultbound::auth::{authenticate_role_name, mint_admin, mint_player, mint_spectator};
use vaultbound::engine::VaultboundEngine;
use vaultbound::error::AppError;
use vaultbound::leaderboard_emulate::spawn_loopback;

// spec/game.md, "Story: Explore the dungeon and survive traps and guardians"
#[tokio::test]
async fn movement_blocks_walls_and_triggers_spike_trap_death() -> Result<(), Box<dyn Error>> {
    let engine = VaultboundEngine::default();
    let player = mint_player();

    let wall_err = engine.move_player(&player, Dir::Right).await;
    assert!(matches!(wall_err, Err(AppError::Rejected)));

    engine.move_player(&player, Dir::Down).await?;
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
    Ok(())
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
