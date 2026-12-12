use std::error::Error;
use std::net::SocketAddr;
use std::sync::Arc;

use axum::body::{Body, to_bytes};
use axum::extract::ConnectInfo;
use axum::http::{Request, StatusCode};
use examples_rust_game_gen::game_kinds::{
    ALL_ENDPOINTS, ATTACK_ROUTE, MOVE_ROUTE, READ_GAME_ROUTE, RESET_ROUTE, SUBMIT_SCORE_ROUTE,
};
use examples_rust_game_gen::grid::{Pos, grid_size, is_trap, is_wall, vault_pos};
use futures_util::StreamExt;
use tokio::net::TcpListener;
use tokio_tungstenite::connect_async;
use tower::ServiceExt;
use vaultbound::auth::ROLE_HEADER;
use vaultbound::engine::VaultboundEngine;
use vaultbound::server::build_router;

async fn body_json(body: Body) -> Result<serde_json::Value, Box<dyn Error>> {
    let bytes = to_bytes(body, 1024 * 1024).await?;
    Ok(serde_json::from_slice(&bytes)?)
}

async fn observe(client: &reqwest::Client, addr: SocketAddr) -> reqwest::Result<serde_json::Value> {
    client
        .get(format!("http://{addr}{}", READ_GAME_ROUTE.path))
        .header(ROLE_HEADER, "Spectator")
        .send()
        .await?
        .error_for_status()?
        .json()
        .await
}

// spec/game.md, "Story: Reset the run as admin and preserve turn monotonicity"
// spec/game.md, "Story: Control and observe the dungeon over HTTP"
#[tokio::test]
async fn http_routes_enforce_roles_and_serve_canvas_ui() -> Result<(), Box<dyn Error>> {
    assert_eq!(ALL_ENDPOINTS.len(), 8);

    let engine = Arc::new(VaultboundEngine::default());
    let app = build_router(Arc::clone(&engine))?;

    let home_res = app
        .clone()
        .oneshot(Request::builder().uri("/").body(Body::empty())?)
        .await?;
    assert_eq!(home_res.status(), StatusCode::OK);
    let html_bytes = to_bytes(home_res.into_body(), 1024 * 1024).await?;
    let html = String::from_utf8(html_bytes.to_vec())?;
    assert!(html.contains("<canvas id=\"board\""));
    assert!(html.contains("VAULTBOUND"));

    let (_, embedded) = html
        .split_once(r#"id="game-model">"#)
        .ok_or("missing game model")?;
    let (json, _) = embedded
        .split_once("</script>")
        .ok_or("unterminated game model")?;
    let model: serde_json::Value = serde_json::from_str(json)?;
    assert_eq!(model["roleHeader"], ROLE_HEADER);
    assert_eq!(model["size"], grid_size());
    let vault = vault_pos();
    assert_eq!(model["vault"], format!("{},{}", vault.x, vault.y));
    for y in 0..grid_size() {
        for x in 0..grid_size() {
            let tile = serde_json::Value::String(format!("{x},{y}"));
            let p = Pos { x, y };
            assert_eq!(
                model["walls"]
                    .as_array()
                    .ok_or("missing walls")?
                    .contains(&tile),
                is_wall(&p)
            );
            assert_eq!(
                model["traps"]
                    .as_array()
                    .ok_or("missing traps")?
                    .contains(&tile),
                is_trap(&p)
            );
        }
    }
    for endpoint in ALL_ENDPOINTS {
        let key = if endpoint.action.is_empty() {
            endpoint.name
        } else {
            endpoint.action
        };
        let route = &model["routes"][key];
        assert_eq!(route["path"], endpoint.path);
        assert_eq!(route["method"], endpoint.method.as_str());
        assert_eq!(route["role"], endpoint.role);
        if endpoint.action != "submitScore" {
            assert!(html.contains(&format!(
                r#"data-quint="{key}" data-story='spec/game.md, "Story: "#
            )));
        }
    }

    let read_res = app
        .clone()
        .oneshot(
            Request::builder()
                .uri(READ_GAME_ROUTE.axum_path)
                .header(ROLE_HEADER, "Spectator")
                .body(Body::empty())?,
        )
        .await?;
    assert_eq!(read_res.status(), StatusCode::OK);
    let read_json = body_json(read_res.into_body()).await?;
    assert_eq!(read_json["state"]["hp"], 10);
    assert_eq!(read_json["state"]["turn"], 0);

    let spec_move = app
        .clone()
        .oneshot(
            Request::builder()
                .method("POST")
                .uri(MOVE_ROUTE.axum_path)
                .header(ROLE_HEADER, "Spectator")
                .header("content-type", "application/json")
                .body(Body::from(r#"{"dir":"Down"}"#))?,
        )
        .await?;
    assert_eq!(spec_move.status(), StatusCode::FORBIDDEN);

    let player_move = app
        .clone()
        .oneshot(
            Request::builder()
                .method("POST")
                .uri(MOVE_ROUTE.axum_path)
                .header(ROLE_HEADER, "Player")
                .header("content-type", "application/json")
                .body(Body::from(r#"{"dir":"Down"}"#))?,
        )
        .await?;
    assert_eq!(player_move.status(), StatusCode::OK);
    let moved_json = body_json(player_move.into_body()).await?;
    assert_eq!(moved_json["state"]["turn"], 1);
    assert_eq!(moved_json["state"]["playerPos"]["y"], 2);

    let player_reset = app
        .clone()
        .oneshot(
            Request::builder()
                .method("POST")
                .uri(RESET_ROUTE.axum_path)
                .header(ROLE_HEADER, "Player")
                .body(Body::empty())?,
        )
        .await?;
    assert_eq!(player_reset.status(), StatusCode::FORBIDDEN);

    let admin_reset = app
        .oneshot(
            Request::builder()
                .method("POST")
                .uri(RESET_ROUTE.axum_path)
                .header(ROLE_HEADER, "Admin")
                .body(Body::empty())?,
        )
        .await?;
    assert_eq!(admin_reset.status(), StatusCode::OK);
    let reset_json = body_json(admin_reset.into_body()).await?;
    assert_eq!(reset_json["state"]["turn"], 0);
    assert_eq!(reset_json["state"]["playerPos"]["y"], 1);
    Ok(())
}

// spec/game.md, "Story: Explore the dungeon and survive traps and guardians"
// spec/game.md, "Story: Reset the run as admin and preserve turn monotonicity"
// spec/game.md, "Story: Control and observe the dungeon over HTTP"
#[tokio::test]
async fn websocket_endpoint_upgrades_and_streams_initial_snapshot() -> Result<(), Box<dyn Error>> {
    let engine = Arc::new(VaultboundEngine::default());
    let app = build_router(Arc::clone(&engine))?;
    let listener = TcpListener::bind("127.0.0.1:0").await?;
    let addr = listener.local_addr()?;

    let (tx, rx) = tokio::sync::oneshot::channel();
    tokio::spawn(async move {
        let _ = axum::serve(listener, app)
            .with_graceful_shutdown(async {
                let _ = rx.await;
            })
            .await;
    });

    let (mut stream, response) = connect_async(format!("ws://{addr}/ws")).await?;
    assert_eq!(response.status(), StatusCode::SWITCHING_PROTOCOLS);
    let first = stream.next().await.ok_or("no initial snapshot")??;
    let snapshot: serde_json::Value = serde_json::from_str(first.to_text()?)?;
    assert_eq!(
        snapshot["state"],
        serde_json::to_value(engine.state().await?)?
    );

    let client = reqwest::Client::new();
    for (route, payload, status) in [
        (MOVE_ROUTE, "{", StatusCode::BAD_REQUEST),
        (
            ATTACK_ROUTE,
            r#"{"dir":"Sideways"}"#,
            StatusCode::UNPROCESSABLE_ENTITY,
        ),
        (
            SUBMIT_SCORE_ROUTE,
            r#"{"token":false}"#,
            StatusCode::UNPROCESSABLE_ENTITY,
        ),
    ] {
        let rejected = client
            .post(format!("http://{addr}{}", route.path))
            .header(ROLE_HEADER, route.role)
            .header("content-type", "application/json")
            .body(payload)
            .send()
            .await?;
        assert_eq!(rejected.status(), status);
        assert!(
            rejected
                .headers()
                .get("content-type")
                .is_some_and(|h| h.as_bytes().starts_with(b"text/plain"))
        );
        assert_eq!(observe(&client, addr).await?, snapshot);
    }

    let mut recording = include_str!("../../../test/traces/game.jsonl")
        .lines()
        .map(serde_json::from_str::<serde_json::Value>);
    let start = recording.next().ok_or("missing initial observation")??;
    assert_eq!(start["state"], snapshot["state"]);
    for (route, role, dir, status) in [
        (MOVE_ROUTE, "Spectator", Some("Down"), StatusCode::FORBIDDEN),
        (MOVE_ROUTE, "Player", Some("Right"), StatusCode::CONFLICT),
        (MOVE_ROUTE, "Player", Some("Down"), StatusCode::OK),
        (RESET_ROUTE, "Player", None, StatusCode::FORBIDDEN),
        (RESET_ROUTE, "Admin", None, StatusCode::OK),
    ] {
        let step = recording.next().ok_or("missing action observation")??;
        let mut payload = step["event"].clone();
        let event = payload.as_object_mut().ok_or("missing event")?;
        assert_eq!(event.remove("type"), Some(serde_json::json!(route.action)));
        assert_eq!(event.get("dir").and_then(serde_json::Value::as_str), dir);
        assert_eq!(step["by"], role);
        let response = client
            .post(format!("http://{addr}{}", route.path))
            .header(ROLE_HEADER, role)
            .json(&payload)
            .send()
            .await?;
        assert_eq!(response.status(), status);
        let body = response.json::<serde_json::Value>().await?;
        if status == StatusCode::OK {
            let update = stream.next().await.ok_or("no state update")??;
            let streamed: serde_json::Value = serde_json::from_str(update.to_text()?)?;
            assert_eq!(streamed["state"], body["state"]);
            assert_eq!(streamed["state"]["turn"], if dir.is_some() { 1 } else { 0 });
        } else if status == StatusCode::FORBIDDEN {
            assert_eq!(body["code"], "forbidden");
        } else {
            assert_eq!(body["code"], "rejected");
        }
        assert_eq!(observe(&client, addr).await?["state"], step["state"]);
        if status == StatusCode::OK {
            assert_eq!(body["state"], step["state"]);
        }
    }
    assert!(recording.next().is_none());
    stream.close(None).await?;

    let _ = tx.send(());
    Ok(())
}

// spec/game.md, "Story: Control and observe the dungeon over HTTP"
#[tokio::test]
async fn app_dir_endpoint_allows_loopback_and_blocks_origin_and_remote_peers()
-> Result<(), Box<dyn Error>> {
    let engine = Arc::new(VaultboundEngine::default());
    let app = build_router(Arc::clone(&engine))?;

    let remote_req = Request::builder()
        .uri("/__vibestack/app-dir")
        .header("host", "127.0.0.1:5173")
        .extension(ConnectInfo(SocketAddr::from(([198, 51, 100, 1], 4444))))
        .body(Body::empty())?;
    let remote_res = app.clone().oneshot(remote_req).await?;
    assert_eq!(remote_res.status(), StatusCode::NOT_FOUND);

    let listener = TcpListener::bind("127.0.0.1:0").await?;
    let addr = listener.local_addr()?;
    let (tx, rx) = tokio::sync::oneshot::channel();
    tokio::spawn(async move {
        let _ = axum::serve(
            listener,
            app.into_make_service_with_connect_info::<SocketAddr>(),
        )
        .with_graceful_shutdown(async {
            let _ = rx.await;
        })
        .await;
    });

    let client = reqwest::Client::new();
    let ok_res = client
        .get(format!("http://{addr}/__vibestack/app-dir"))
        .send()
        .await?;
    assert_eq!(ok_res.status(), StatusCode::OK);
    let body: serde_json::Value = ok_res.json().await?;
    assert_eq!(body["name"], "vaultbound");
    assert_eq!(body["lang"], "rust");
    assert!(body["root"].as_str().is_some_and(|s| !s.is_empty()));

    let origin_res = client
        .get(format!("http://{addr}/__vibestack/app-dir"))
        .header("origin", "http://evil.example")
        .send()
        .await?;
    assert_eq!(origin_res.status(), StatusCode::NOT_FOUND);

    let cross_site_res = client
        .get(format!("http://{addr}/__vibestack/app-dir"))
        .header("sec-fetch-site", "cross-site")
        .send()
        .await?;
    assert_eq!(cross_site_res.status(), StatusCode::NOT_FOUND);

    let _ = tx.send(());
    Ok(())
}
