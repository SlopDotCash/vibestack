use std::sync::Arc;
use std::time::Duration;

use crossterm::event::{self, Event as TermEvent, KeyCode, KeyEventKind};
use crossterm::terminal::{
    EnterAlternateScreen, LeaveAlternateScreen, disable_raw_mode, enable_raw_mode,
};
use examples_rust_game_gen::game::{GameState, ItemKind, Phase};
use examples_rust_game_gen::grid::{Dir, Pos, grid_size, is_trap, is_vault_tile, is_wall};
use ratatui::backend::CrosstermBackend;
use ratatui::layout::{Constraint, Direction, Layout};
use ratatui::style::{Color, Modifier, Style};
use ratatui::text::{Line, Span};
use ratatui::widgets::{Block, Borders, Gauge, List, ListItem, Paragraph};
use ratatui::{Frame, Terminal};

use crate::auth::{mint_admin, mint_player};
use crate::engine::VaultboundEngine;
use crate::error::AppError;

// spec/grid.md, "Bounds, walls, spike traps, key and vault predicates"
fn tile_span(state: &GameState, x: i64, y: i64) -> Span<'static> {
    let pos = Pos { x, y };
    if state.player_pos == pos {
        return Span::styled(
            " @ ",
            Style::default()
                .fg(Color::Cyan)
                .add_modifier(Modifier::BOLD),
        );
    }
    if state.guardians.iter().any(|g| g.pos == pos) {
        return Span::styled(
            " G ",
            Style::default().fg(Color::Red).add_modifier(Modifier::BOLD),
        );
    }
    if let Some(item) = state.items.iter().find(|it| it.pos == pos) {
        return match item.kind {
            ItemKind::Key => Span::styled(
                " K ",
                Style::default()
                    .fg(Color::Yellow)
                    .add_modifier(Modifier::BOLD),
            ),
            ItemKind::Potion => Span::styled(
                " P ",
                Style::default()
                    .fg(Color::Green)
                    .add_modifier(Modifier::BOLD),
            ),
            ItemKind::Gold => Span::styled(
                " $ ",
                Style::default()
                    .fg(Color::LightYellow)
                    .add_modifier(Modifier::BOLD),
            ),
        };
    }
    if is_wall(&pos) {
        return Span::styled(" # ", Style::default().fg(Color::DarkGray));
    }
    if is_trap(&pos) {
        return Span::styled(" ^ ", Style::default().fg(Color::LightRed));
    }
    if is_vault_tile(&pos) {
        return Span::styled(
            " V ",
            Style::default()
                .fg(Color::Magenta)
                .add_modifier(Modifier::BOLD),
        );
    }
    Span::styled(" . ", Style::default().fg(Color::Gray))
}

pub fn render_frame(frame: &mut Frame<'_>, state: &GameState, log: &[String]) {
    let root_chunks = Layout::default()
        .direction(Direction::Vertical)
        .constraints([
            Constraint::Length(3),
            Constraint::Min(11),
            Constraint::Length(3),
        ])
        .split(frame.area());

    let size = grid_size();
    let playing = format!("VAULTBOUND // {size}x{size} Tactical Dungeon [PLAYING]");
    let banner = match state.phase {
        Phase::Playing => playing.as_str(),
        Phase::Won => "VAULTBOUND // VICTORY — VAULT UNLOCKED!",
        Phase::Lost => "VAULTBOUND // DEFEAT — FALLEN IN THE VAULT",
    };
    let banner_color = match state.phase {
        Phase::Playing => Color::Cyan,
        Phase::Won => Color::Green,
        Phase::Lost => Color::Red,
    };
    let header = Paragraph::new(banner)
        .style(
            Style::default()
                .fg(banner_color)
                .add_modifier(Modifier::BOLD),
        )
        .block(Block::default().borders(Borders::ALL));
    frame.render_widget(header, root_chunks[0]);

    let body_chunks = Layout::default()
        .direction(Direction::Horizontal)
        .constraints([Constraint::Length(27), Constraint::Min(30)])
        .split(root_chunks[1]);

    let mut rows = Vec::with_capacity(usize::try_from(size).unwrap_or_default());
    for y in 0..size {
        let mut spans = Vec::with_capacity(usize::try_from(size).unwrap_or_default());
        for x in 0..size {
            spans.push(tile_span(state, x, y));
        }
        rows.push(Line::from(spans));
    }
    let map_widget = Paragraph::new(rows).block(
        Block::default()
            .title(format!(" Dungeon ({size}x{size}) "))
            .borders(Borders::ALL),
    );
    frame.render_widget(map_widget, body_chunks[0]);

    let right_chunks = Layout::default()
        .direction(Direction::Vertical)
        .constraints([
            Constraint::Length(3),
            Constraint::Length(6),
            Constraint::Min(4),
        ])
        .split(body_chunks[1]);

    let hp_ratio = if state.max_hp > 0 {
        (state.hp.clamp(0, state.max_hp) as f64) / (state.max_hp as f64)
    } else {
        0.0
    };
    let hp_gauge = Gauge::default()
        .block(Block::default().title(" Health ").borders(Borders::ALL))
        .gauge_style(Style::default().fg(if state.hp <= 3 {
            Color::Red
        } else {
            Color::Green
        }))
        .ratio(hp_ratio)
        .label(format!("HP {}/{}", state.hp, state.max_hp));
    frame.render_widget(hp_gauge, right_chunks[0]);

    let stats_lines = vec![
        Line::from(format!(
            "Turn: {}   Score: {}   Gold: {}",
            state.turn, state.score, state.gold
        )),
        Line::from(format!(
            "Keys: {}   Potions: {}   Guardians: {}",
            state.keys,
            state.potions,
            state.guardians.len()
        )),
        Line::from(format!(
            "Pos: ({}, {})   Submitted: {}",
            state.player_pos.x, state.player_pos.y, state.score_submitted
        )),
    ];
    let stats_widget =
        Paragraph::new(stats_lines).block(Block::default().title(" Status ").borders(Borders::ALL));
    frame.render_widget(stats_widget, right_chunks[1]);

    let log_items: Vec<ListItem<'_>> = log
        .iter()
        .rev()
        .take(6)
        .map(|entry| ListItem::new(Line::from(entry.as_str())))
        .collect();
    let log_widget =
        List::new(log_items).block(Block::default().title(" Combat Log ").borders(Borders::ALL));
    frame.render_widget(log_widget, right_chunks[2]);

    let controls = Paragraph::new(
        "WASD/Arrows: Move | IJKL: Attack | E: Pickup | H: Potion | U: Unlock | R: Reset | Q: Quit",
    )
    .style(Style::default().fg(Color::DarkGray))
    .block(Block::default().borders(Borders::ALL));
    frame.render_widget(controls, root_chunks[2]);
}

pub async fn run_tui(engine: Arc<VaultboundEngine>) -> Result<(), AppError> {
    enable_raw_mode()?;
    let mut stdout = std::io::stdout();
    crossterm::execute!(stdout, EnterAlternateScreen)?;
    let backend = CrosstermBackend::new(stdout);
    let mut terminal = Terminal::new(backend)?;

    let player = mint_player();
    let admin = mint_admin();

    let loop_result: Result<(), AppError> = async {
        loop {
            let state = engine.state().await?;
            let log = engine.log_entries().await;
            terminal.draw(|frame| render_frame(frame, &state, &log))?;

            if event::poll(Duration::from_millis(80))?
                && let TermEvent::Key(key) = event::read()?
                && key.kind == KeyEventKind::Press
            {
                match key.code {
                    KeyCode::Char('q' | 'Q') | KeyCode::Esc => break,
                    KeyCode::Char('w' | 'W') | KeyCode::Up => {
                        let _ = engine.move_player(&player, Dir::Up).await;
                    }
                    KeyCode::Char('s' | 'S') | KeyCode::Down => {
                        let _ = engine.move_player(&player, Dir::Down).await;
                    }
                    KeyCode::Char('a' | 'A') | KeyCode::Left => {
                        let _ = engine.move_player(&player, Dir::Left).await;
                    }
                    KeyCode::Char('d' | 'D') | KeyCode::Right => {
                        let _ = engine.move_player(&player, Dir::Right).await;
                    }
                    KeyCode::Char('i' | 'I') => {
                        let _ = engine.attack(&player, Dir::Up).await;
                    }
                    KeyCode::Char('k' | 'K') => {
                        let _ = engine.attack(&player, Dir::Down).await;
                    }
                    KeyCode::Char('j' | 'J') => {
                        let _ = engine.attack(&player, Dir::Left).await;
                    }
                    KeyCode::Char('l' | 'L') => {
                        let _ = engine.attack(&player, Dir::Right).await;
                    }
                    KeyCode::Char('e' | 'E' | ' ') => {
                        let _ = engine.pickup(&player).await;
                    }
                    KeyCode::Char('h' | 'H') => {
                        let _ = engine.use_potion(&player).await;
                    }
                    KeyCode::Char('u' | 'U') => {
                        let _ = engine.unlock_vault(&player).await;
                    }
                    KeyCode::Char('r' | 'R') => {
                        let _ = engine.reset_game(&admin).await;
                    }
                    _ => {}
                }
            }
        }
        Ok(())
    }
    .await;

    let _ = disable_raw_mode();
    let _ = crossterm::execute!(terminal.backend_mut(), LeaveAlternateScreen);
    let _ = terminal.show_cursor();
    loop_result
}
