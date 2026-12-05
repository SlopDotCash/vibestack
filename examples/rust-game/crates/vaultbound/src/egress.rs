use examples_rust_game_gen::_emulate::{NAMESPACE_HEADER, leaderboard_url};
use examples_rust_game_gen::game::{SecretLeaderboardToken, declassify_to_leaderboard};
use reqwest::{Client, Response};

use crate::error::AppError;
use crate::leaderboard_emulate::{ScoreReceipt, ScoreSubmission};

pub const LEADERBOARD_BASE_URL_ENV: &str = "LEADERBOARD_BASE_URL";
const DEFAULT_LOOPBACK_LEADERBOARD: &str = "http://127.0.0.1:4101";

#[derive(Debug, Clone)]
pub struct LeaderboardConfig {
    pub base_url_override: Option<String>,
    pub namespace: Option<String>,
}

impl Default for LeaderboardConfig {
    fn default() -> Self {
        Self {
            base_url_override: None,
            namespace: std::env::var("VIBESTACK_EMULATE_NAMESPACE").ok(),
        }
    }
}

impl LeaderboardConfig {
    pub fn resolved_base_url(&self) -> String {
        if let Some(url) = &self.base_url_override
            && !url.is_empty()
        {
            return url.clone();
        }
        if let Ok(url) = std::env::var(LEADERBOARD_BASE_URL_ENV)
            && !url.is_empty()
        {
            return url;
        }
        leaderboard_url(DEFAULT_LOOPBACK_LEADERBOARD)
    }
}

async fn parse_receipt(response: Response) -> Result<ScoreReceipt, AppError> {
    if !response.status().is_success() {
        return Err(AppError::Leaderboard(format!(
            "leaderboard returned HTTP {}",
            response.status()
        )));
    }
    response
        .json::<ScoreReceipt>()
        .await
        .map_err(|err| AppError::Leaderboard(err.to_string()))
}

async fn dispatch_authenticated_post(
    request: reqwest::RequestBuilder,
    token: &SecretLeaderboardToken,
) -> Result<ScoreReceipt, AppError> {
    match request
        .bearer_auth(declassify_to_leaderboard(token))
        .send()
        .await
    {
        Ok(resp) => parse_receipt(resp).await,
        Err(err) => Err(AppError::Leaderboard(err.to_string())),
    }
}

pub async fn submit_leaderboard_score(
    config: &LeaderboardConfig,
    score: i64,
    gold: i64,
    turns: i64,
    token: &SecretLeaderboardToken,
) -> Result<ScoreReceipt, AppError> {
    let base = config.resolved_base_url();
    let endpoint = format!("{}/v1/scores", base.trim_end_matches('/'));
    let payload = ScoreSubmission { score, gold, turns };
    let client = Client::new();
    let mut request = client.post(&endpoint).json(&payload);
    if let Some(ns) = &config.namespace
        && !ns.is_empty()
    {
        request = request.header(NAMESPACE_HEADER, ns);
    }
    dispatch_authenticated_post(request, token).await
}
