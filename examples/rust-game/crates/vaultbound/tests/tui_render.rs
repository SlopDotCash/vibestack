// spec/game.md, "Story: Explore the dungeon and survive traps and guardians"
// spec/game.md, "Story: Unlock the vault to win and submit a leaderboard score"

use std::error::Error;

use examples_rust_game_gen::grid::Dir;
use ratatui::Terminal;
use ratatui::backend::TestBackend;
use vaultbound::auth::mint_player;
use vaultbound::engine::VaultboundEngine;
use vaultbound::tui::render_frame;

fn buffer_to_text(terminal: &Terminal<TestBackend>) -> String {
    let buf = terminal.backend().buffer();
    let mut lines = Vec::with_capacity(usize::from(buf.area.height));
    for y in 0..buf.area.height {
        let mut row = String::with_capacity(usize::from(buf.area.width));
        for x in 0..buf.area.width {
            if let Some(cell) = buf.cell((x, y)) {
                row.push_str(cell.symbol());
            }
        }
        lines.push(row);
    }
    lines.join("\n")
}

// spec/game.md, "Story: Explore the dungeon and survive traps and guardians"
#[tokio::test]
async fn tui_renders_initial_board_and_hud_cleanly() -> Result<(), Box<dyn Error>> {
    let engine = VaultboundEngine::default();
    let state = engine.state().await?;
    let log = engine.log_entries().await;

    let backend = TestBackend::new(90, 24);
    let mut terminal = Terminal::new(backend)?;
    terminal.draw(|frame| render_frame(frame, &state, &log))?;

    let screen = buffer_to_text(&terminal);
    assert!(screen.contains("VAULTBOUND"));
    assert!(screen.contains("[PLAYING]"));
    assert!(screen.contains("HP 10/10"));
    assert!(screen.contains(" @ "));
    assert!(screen.contains(" G "));
    assert!(screen.contains(" K "));
    assert!(screen.contains(" V "));
    assert!(screen.contains(" # "));
    Ok(())
}

// spec/game.md, "Story: Unlock the vault to win and submit a leaderboard score"
#[tokio::test]
async fn tui_renders_key_pickup_and_victory_banner() -> Result<(), Box<dyn Error>> {
    let engine = VaultboundEngine::default();
    let player = mint_player();

    for _ in 0..4 {
        engine.move_player(&player, Dir::Down).await?;
    }
    engine.pickup(&player).await?;

    let backend = TestBackend::new(90, 24);
    let mut terminal = Terminal::new(backend)?;

    let mid_state = engine.state().await?;
    let mid_log = engine.log_entries().await;
    terminal.draw(|frame| render_frame(frame, &mid_state, &mid_log))?;
    let mid_screen = buffer_to_text(&terminal);
    assert!(mid_screen.contains("Keys: 1"));
    assert!(!mid_screen.contains(" K "));

    engine.move_player(&player, Dir::Down).await?;
    for _ in 0..5 {
        engine.move_player(&player, Dir::Right).await?;
    }
    engine.unlock_vault(&player).await?;

    let win_state = engine.state().await?;
    let win_log = engine.log_entries().await;
    terminal.draw(|frame| render_frame(frame, &win_state, &win_log))?;
    let win_screen = buffer_to_text(&terminal);
    assert!(win_screen.contains("VICTORY"));
    assert!(win_screen.contains("Vault unlocked"));
    Ok(())
}
