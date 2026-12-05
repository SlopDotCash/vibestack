# spec/model.md, "Story: Train the micro-transformer"
# spec/chat.md, "Story: Stream a bounded chat generation"
from __future__ import annotations

from collections.abc import Iterator, Sequence
from dataclasses import dataclass
import math
import random
from typing import Any

from gen import model as model_spec
from gen import tokenizer as tok_spec

from .tokenizer import EOS_ID


@dataclass(frozen=True, slots=True)
class TransformerConfig:
    vocab_size: int = 64
    context_len: int = 32
    d_model: int = 20
    n_heads: int = 2
    d_ff: int = 40
    seed: int = 42

    def __post_init__(self) -> None:
        if not tok_spec.validVocab(self.vocab_size):
            raise ValueError(f"vocab_size {self.vocab_size} outside spec bounds")
        if not tok_spec.validContext(self.context_len):
            raise ValueError(f"context_len {self.context_len} outside spec bounds")
        if self.d_model <= 0 or self.n_heads <= 0 or self.d_model % self.n_heads != 0:
            raise ValueError("d_model must be a positive multiple of n_heads")
        if self.d_ff <= 0:
            raise ValueError("d_ff must be positive")


@dataclass(frozen=True, slots=True)
class TrainStepMetrics:
    loss: float
    loss_bp: int
    grad_norm: float


def _init_matrix(rows: int, cols: int, scale: float, rng: random.Random) -> list[list[float]]:
    return [[rng.gauss(0.0, scale) for _ in range(cols)] for _ in range(rows)]


def _zeros_matrix(rows: int, cols: int) -> list[list[float]]:
    return [[0.0] * cols for _ in range(rows)]


def _softmax(xs: list[float]) -> list[float]:
    m = max(xs)
    exps = [math.exp(x - m) for x in xs]
    total = sum(exps)
    inv = 1.0 / total
    return [e * inv for e in exps]


def _rmsnorm_forward(
    xs: list[list[float]], gamma: list[float], eps: float = 1e-5
) -> tuple[list[list[float]], list[float]]:
    d = len(gamma)
    out: list[list[float]] = []
    inv_rms_list: list[float] = []
    for row in xs:
        ms = sum(v * v for v in row) / d
        inv_rms = 1.0 / math.sqrt(ms + eps)
        inv_rms_list.append(inv_rms)
        out.append([row[j] * inv_rms * gamma[j] for j in range(d)])
    return out, inv_rms_list


def _rmsnorm_backward(
    d_out: list[list[float]],
    xs: list[list[float]],
    gamma: list[float],
    inv_rms_list: list[float],
    g_gamma: list[float],
) -> list[list[float]]:
    d = len(gamma)
    d_x: list[list[float]] = []
    for t_idx, row in enumerate(xs):
        dy = d_out[t_idx]
        inv_rms = inv_rms_list[t_idx]
        inv_rms3 = inv_rms * inv_rms * inv_rms
        dot = 0.0
        for j in range(d):
            g_gamma[j] += dy[j] * row[j] * inv_rms
            dot += dy[j] * gamma[j] * row[j]
        scale = dot * inv_rms3 / d
        d_x.append([dy[j] * gamma[j] * inv_rms - row[j] * scale for j in range(d)])
    return d_x


class MicroTransformerLM:
    """Pure-Python 1-layer causal Micro-Transformer (~5.3K params) with analytic backprop & AdamW."""

    def __init__(self, config: TransformerConfig | None = None) -> None:
        self.config = config or TransformerConfig()
        c = self.config
        rng = random.Random(c.seed)
        scale = 1.0 / math.sqrt(c.d_model)
        ff_scale = 1.0 / math.sqrt(c.d_ff)

        self.e_tok: list[list[float]] = _init_matrix(c.vocab_size, c.d_model, scale, rng)
        self.e_pos: list[list[float]] = _init_matrix(c.context_len, c.d_model, scale * 0.5, rng)
        self.rms1_g: list[float] = [1.0] * c.d_model
        self.w_q: list[list[float]] = _init_matrix(c.d_model, c.d_model, scale, rng)
        self.w_k: list[list[float]] = _init_matrix(c.d_model, c.d_model, scale, rng)
        self.w_v: list[list[float]] = _init_matrix(c.d_model, c.d_model, scale, rng)
        self.w_o: list[list[float]] = _init_matrix(c.d_model, c.d_model, scale, rng)
        self.rms2_g: list[float] = [1.0] * c.d_model
        self.w_1: list[list[float]] = _init_matrix(c.d_model, c.d_ff, scale, rng)
        self.b_1: list[float] = [0.0] * c.d_ff
        self.w_2: list[list[float]] = _init_matrix(c.d_ff, c.d_model, ff_scale, rng)
        self.b_2: list[float] = [0.0] * c.d_model
        self.rms_f_g: list[float] = [1.0] * c.d_model
        self.b_out: list[float] = [0.0] * c.vocab_size

        # AdamW moment buffers matched by index to _param_tables().
        self._opt_step: int = 0
        self._m: list[list[float]] = [([0.0] * len(buf)) for buf in self._flat_param_buffers()]
        self._v: list[list[float]] = [([0.0] * len(buf)) for buf in self._flat_param_buffers()]

    @property
    def parameter_count(self) -> int:
        return sum(len(buf) for buf in self._flat_param_buffers())

    def _flat_param_buffers(self) -> list[list[float]]:
        buffers: list[list[float]] = []
        buffers.extend(self.e_tok)
        buffers.extend(self.e_pos)
        buffers.append(self.rms1_g)
        buffers.extend(self.w_q)
        buffers.extend(self.w_k)
        buffers.extend(self.w_v)
        buffers.extend(self.w_o)
        buffers.append(self.rms2_g)
        buffers.extend(self.w_1)
        buffers.append(self.b_1)
        buffers.extend(self.w_2)
        buffers.append(self.b_2)
        buffers.append(self.rms_f_g)
        buffers.append(self.b_out)
        return buffers

    def forward(self, token_ids: Sequence[int]) -> list[list[float]]:
        """Run causal forward pass and return logits of shape [T, vocab_size]."""
        logits, _ = self._forward_with_cache(token_ids)
        return logits

    def _forward_with_cache(self, token_ids: Sequence[int]) -> tuple[list[list[float]], dict[str, Any]]:
        c = self.config
        seq = list(token_ids[-c.context_len :])
        t_len = len(seq)
        if t_len == 0:
            raise ValueError("token_ids must be non-empty")
        d = c.d_model
        h = c.n_heads
        hd = d // h
        inv_sqrt_hd = 1.0 / math.sqrt(hd)

        x0: list[list[float]] = [
            [self.e_tok[seq[t]][j] + self.e_pos[t][j] for j in range(d)] for t in range(t_len)
        ]
        xn1, inv_rms1 = _rmsnorm_forward(x0, self.rms1_g)

        q = _matmul(xn1, self.w_q)
        k = _matmul(xn1, self.w_k)
        v = _matmul(xn1, self.w_v)

        attn_probs: list[list[list[float]]] = []
        attn_ctx: list[list[float]] = [[0.0] * d for _ in range(t_len)]
        for head in range(h):
            off = head * hd
            head_probs: list[list[float]] = []
            for i in range(t_len):
                qi = q[i]
                scores = [
                    sum(qi[off + u] * k[j][off + u] for u in range(hd)) * inv_sqrt_hd for j in range(i + 1)
                ]
                probs = _softmax(scores)
                head_probs.append(probs)
                row_out = attn_ctx[i]
                for u in range(hd):
                    acc = 0.0
                    for j, p_ij in enumerate(probs):
                        acc += p_ij * v[j][off + u]
                    row_out[off + u] = acc
            attn_probs.append(head_probs)

        attn_proj = _matmul(attn_ctx, self.w_o)
        x1 = [[x0[t][j] + attn_proj[t][j] for j in range(d)] for t in range(t_len)]

        xn2, inv_rms2 = _rmsnorm_forward(x1, self.rms2_g)
        ff_pre = _matmul_add_bias(xn2, self.w_1, self.b_1)
        ff_act = [[val if val > 0.0 else 0.0 for val in row] for row in ff_pre]
        ff_out = _matmul_add_bias(ff_act, self.w_2, self.b_2)
        x2 = [[x1[t][j] + ff_out[t][j] for j in range(d)] for t in range(t_len)]

        xf, inv_rms_f = _rmsnorm_forward(x2, self.rms_f_g)

        logits: list[list[float]] = []
        for t in range(t_len):
            h_t = xf[t]
            row_logits = [
                sum(h_t[j] * self.e_tok[v_idx][j] for j in range(d)) + self.b_out[v_idx]
                for v_idx in range(c.vocab_size)
            ]
            logits.append(row_logits)

        cache: dict[str, Any] = {
            "seq": seq,
            "x0": x0,
            "xn1": xn1,
            "inv_rms1": inv_rms1,
            "q": q,
            "k": k,
            "v": v,
            "attn_probs": attn_probs,
            "attn_ctx": attn_ctx,
            "x1": x1,
            "xn2": xn2,
            "inv_rms2": inv_rms2,
            "ff_pre": ff_pre,
            "ff_act": ff_act,
            "x2": x2,
            "xf": xf,
            "inv_rms_f": inv_rms_f,
        }
        return logits, cache

    def train_step(
        self,
        sequences: Sequence[Sequence[int]],
        *,
        lr: float = 0.04,
        weight_decay: float = 0.001,
    ) -> TrainStepMetrics:
        """Execute one exact analytic backprop + AdamW step over a batch of token sequences."""
        c = self.config
        d = c.d_model
        h = c.n_heads
        hd = d // h
        inv_sqrt_hd = 1.0 / math.sqrt(hd)

        g_e_tok = _zeros_matrix(c.vocab_size, d)
        g_e_pos = _zeros_matrix(c.context_len, d)
        g_rms1 = [0.0] * d
        g_w_q = _zeros_matrix(d, d)
        g_w_k = _zeros_matrix(d, d)
        g_w_v = _zeros_matrix(d, d)
        g_w_o = _zeros_matrix(d, d)
        g_rms2 = [0.0] * d
        g_w_1 = _zeros_matrix(d, c.d_ff)
        g_b_1 = [0.0] * c.d_ff
        g_w_2 = _zeros_matrix(c.d_ff, d)
        g_b_2 = [0.0] * d
        g_rms_f = [0.0] * d
        g_b_out = [0.0] * c.vocab_size

        total_loss = 0.0
        total_tokens = 0

        for raw_seq in sequences:
            clipped = list(raw_seq[: c.context_len + 1])
            if len(clipped) < 2:
                continue
            inputs = clipped[:-1]
            targets = clipped[1:]
            t_len = len(inputs)
            logits, cache = self._forward_with_cache(inputs)

            # Cross-entropy loss & d_logits
            d_logits: list[list[float]] = []
            for t in range(t_len):
                probs = _softmax(logits[t])
                tgt = targets[t]
                total_loss += -math.log(max(probs[tgt], 1e-12))
                probs[tgt] -= 1.0
                d_logits.append(probs)
            total_tokens += t_len

            # Backprop through tied LM head: logits = xf @ E_tok^T + b_out
            xf: list[list[float]] = cache["xf"]
            d_xf: list[list[float]] = [[0.0] * d for _ in range(t_len)]
            for t in range(t_len):
                dl = d_logits[t]
                ht = xf[t]
                dxt = d_xf[t]
                for v_idx in range(c.vocab_size):
                    dv = dl[v_idx]
                    g_b_out[v_idx] += dv
                    et_v = self.e_tok[v_idx]
                    get_v = g_e_tok[v_idx]
                    for j in range(d):
                        dxt[j] += dv * et_v[j]
                        get_v[j] += dv * ht[j]

            # Final RMSNorm
            d_x2 = _rmsnorm_backward(d_xf, cache["x2"], self.rms_f_g, cache["inv_rms_f"], g_rms_f)

            # FFN residual branch
            ff_act: list[list[float]] = cache["ff_act"]
            ff_pre: list[list[float]] = cache["ff_pre"]
            xn2: list[list[float]] = cache["xn2"]

            d_ff_act = _matmul_right_t(d_x2, self.w_2)
            _accumulate_outer(ff_act, d_x2, g_w_2)
            for row in d_x2:
                for j in range(d):
                    g_b_2[j] += row[j]

            d_ff_pre = [
                [d_ff_act[t][k] if ff_pre[t][k] > 0.0 else 0.0 for k in range(c.d_ff)] for t in range(t_len)
            ]
            d_xn2 = _matmul_right_t(d_ff_pre, self.w_1)
            _accumulate_outer(xn2, d_ff_pre, g_w_1)
            for row in d_ff_pre:
                for k in range(c.d_ff):
                    g_b_1[k] += row[k]

            d_x1_from_ff = _rmsnorm_backward(d_xn2, cache["x1"], self.rms2_g, cache["inv_rms2"], g_rms2)
            d_x1 = [[d_x2[t][j] + d_x1_from_ff[t][j] for j in range(d)] for t in range(t_len)]

            # Attention output projection
            attn_ctx: list[list[float]] = cache["attn_ctx"]
            d_attn_ctx = _matmul_right_t(d_x1, self.w_o)
            _accumulate_outer(attn_ctx, d_x1, g_w_o)

            # Multi-head causal self-attention backward
            q: list[list[float]] = cache["q"]
            k_mat: list[list[float]] = cache["k"]
            v_mat: list[list[float]] = cache["v"]
            attn_probs: list[list[list[float]]] = cache["attn_probs"]
            d_q = _zeros_matrix(t_len, d)
            d_k = _zeros_matrix(t_len, d)
            d_v = _zeros_matrix(t_len, d)

            for head in range(h):
                off = head * hd
                h_probs = attn_probs[head]
                for i in range(t_len):
                    probs = h_probs[i]
                    d_ctx_i = d_attn_ctx[i]
                    d_probs: list[float] = [0.0] * (i + 1)
                    for j in range(i + 1):
                        p_ij = probs[j]
                        vj = v_mat[j]
                        dvj = d_v[j]
                        dot_pv = 0.0
                        for u in range(hd):
                            g_u = d_ctx_i[off + u]
                            dot_pv += g_u * vj[off + u]
                            dvj[off + u] += p_ij * g_u
                        d_probs[j] = dot_pv
                    dot_dp = sum(probs[j] * d_probs[j] for j in range(i + 1))
                    qi = q[i]
                    dqi = d_q[i]
                    for j in range(i + 1):
                        d_score = probs[j] * (d_probs[j] - dot_dp) * inv_sqrt_hd
                        kj = k_mat[j]
                        dkj = d_k[j]
                        for u in range(hd):
                            dqi[off + u] += d_score * kj[off + u]
                            dkj[off + u] += d_score * qi[off + u]

            xn1: list[list[float]] = cache["xn1"]
            _accumulate_outer(xn1, d_q, g_w_q)
            _accumulate_outer(xn1, d_k, g_w_k)
            _accumulate_outer(xn1, d_v, g_w_v)
            d_xn1_q = _matmul_right_t(d_q, self.w_q)
            d_xn1_k = _matmul_right_t(d_k, self.w_k)
            d_xn1_v = _matmul_right_t(d_v, self.w_v)
            d_xn1 = [[d_xn1_q[t][j] + d_xn1_k[t][j] + d_xn1_v[t][j] for j in range(d)] for t in range(t_len)]

            d_x0_from_attn = _rmsnorm_backward(d_xn1, cache["x0"], self.rms1_g, cache["inv_rms1"], g_rms1)
            d_x0 = [[d_x1[t][j] + d_x0_from_attn[t][j] for j in range(d)] for t in range(t_len)]

            seq_in: list[int] = cache["seq"]
            for t in range(t_len):
                tok = seq_in[t]
                dx0_t = d_x0[t]
                for j in range(d):
                    g_e_tok[tok][j] += dx0_t[j]
                    g_e_pos[t][j] += dx0_t[j]

        if total_tokens == 0:
            raise ValueError("training batch contained no valid token pairs")

        inv_n = 1.0 / total_tokens
        grad_buffers: list[list[float]] = []
        grad_buffers.extend(g_e_tok)
        grad_buffers.extend(g_e_pos)
        grad_buffers.append(g_rms1)
        grad_buffers.extend(g_w_q)
        grad_buffers.extend(g_w_k)
        grad_buffers.extend(g_w_v)
        grad_buffers.extend(g_w_o)
        grad_buffers.append(g_rms2)
        grad_buffers.extend(g_w_1)
        grad_buffers.append(g_b_1)
        grad_buffers.extend(g_w_2)
        grad_buffers.append(g_b_2)
        grad_buffers.append(g_rms_f)
        grad_buffers.append(g_b_out)

        sq_norm = 0.0
        for gbuf in grad_buffers:
            for i in range(len(gbuf)):
                gbuf[i] *= inv_n
                sq_norm += gbuf[i] * gbuf[i]
        grad_norm = math.sqrt(sq_norm)

        # Clip gradients at 2.0 for crisp stability.
        clip_scale = 2.0 / grad_norm if grad_norm > 2.0 else 1.0

        self._opt_step += 1
        beta1 = 0.9
        beta2 = 0.999
        eps = 1e-8
        bc1 = 1.0 - beta1**self._opt_step
        bc2 = 1.0 - beta2**self._opt_step
        param_buffers = self._flat_param_buffers()

        for b_idx, (pbuf, gbuf) in enumerate(zip(param_buffers, grad_buffers, strict=True)):
            mbuf = self._m[b_idx]
            vbuf = self._v[b_idx]
            for i in range(len(pbuf)):
                g = gbuf[i] * clip_scale
                m_i = beta1 * mbuf[i] + (1.0 - beta1) * g
                v_i = beta2 * vbuf[i] + (1.0 - beta2) * g * g
                mbuf[i] = m_i
                vbuf[i] = v_i
                m_hat = m_i / bc1
                v_hat = v_i / bc2
                pbuf[i] -= lr * (m_hat / (math.sqrt(v_hat) + eps) + weight_decay * pbuf[i])

        avg_loss = total_loss * inv_n
        raw_bp = round(avg_loss * 10_000)
        loss_bp = max(0, min(model_spec.MAX_LOSS_BP, raw_bp))
        return TrainStepMetrics(loss=avg_loss, loss_bp=loss_bp, grad_norm=grad_norm)

    def stream_generate(
        self,
        prompt_ids: Sequence[int],
        *,
        max_tokens: int = 16,
        temp_millis: int = 600,
        top_k: int = 8,
        seed: int = 7,
    ) -> Iterator[int]:
        """Deterministically sample autoregressive tokens bounded by spec/tokenizer.md."""
        if not tok_spec.validTempMillis(temp_millis):
            raise ValueError(f"temp_millis {temp_millis} outside spec bounds")
        if not tok_spec.validTopK(top_k):
            raise ValueError(f"top_k {top_k} outside spec bounds")
        if max_tokens <= 0 or max_tokens > tok_spec.MAX_GEN_TOKENS:
            raise ValueError(f"max_tokens {max_tokens} outside [1, {tok_spec.MAX_GEN_TOKENS}]")
        if not prompt_ids:
            raise ValueError("prompt_ids must be non-empty")

        c = self.config
        context = list(prompt_ids[-c.context_len :])
        temp = temp_millis / 1000.0
        k = min(top_k, c.vocab_size)
        rng = random.Random(seed)

        for _ in range(max_tokens):
            logits = self.forward(context)[-1]
            scaled = [val / temp for val in logits]
            ranked = sorted(range(c.vocab_size), key=lambda idx: (-scaled[idx], idx))[:k]
            top_probs = _softmax([scaled[idx] for idx in ranked])
            draw = rng.random()
            cum = 0.0
            chosen = ranked[-1]
            for idx, prob in zip(ranked, top_probs, strict=True):
                cum += prob
                if draw <= cum:
                    chosen = idx
                    break
            yield chosen
            if chosen == EOS_ID:
                break
            context.append(chosen)
            if len(context) > c.context_len:
                context = context[-c.context_len :]

    def state_dict(self) -> dict[str, Any]:
        return {
            "config": {
                "vocab_size": self.config.vocab_size,
                "context_len": self.config.context_len,
                "d_model": self.config.d_model,
                "n_heads": self.config.n_heads,
                "d_ff": self.config.d_ff,
                "seed": self.config.seed,
            },
            "opt_step": self._opt_step,
            "weights": {
                "e_tok": self.e_tok,
                "e_pos": self.e_pos,
                "rms1_g": self.rms1_g,
                "w_q": self.w_q,
                "w_k": self.w_k,
                "w_v": self.w_v,
                "w_o": self.w_o,
                "rms2_g": self.rms2_g,
                "w_1": self.w_1,
                "b_1": self.b_1,
                "w_2": self.w_2,
                "b_2": self.b_2,
                "rms_f_g": self.rms_f_g,
                "b_out": self.b_out,
            },
        }

    def load_state_dict(self, payload: dict[str, Any]) -> None:
        cfg_raw: Any = payload.get("config")
        weights_raw: Any = payload.get("weights")
        if not isinstance(cfg_raw, dict) or not isinstance(weights_raw, dict):
            raise ValueError("invalid model state_dict")
        cfg: dict[str, Any] = {str(k): v for k, v in cfg_raw.items()}  # pyright: ignore[reportUnknownVariableType,reportUnknownArgumentType]
        weights: dict[str, Any] = {str(k): v for k, v in weights_raw.items()}  # pyright: ignore[reportUnknownVariableType,reportUnknownArgumentType]
        loaded_cfg = TransformerConfig(
            vocab_size=int(cfg["vocab_size"]),
            context_len=int(cfg["context_len"]),
            d_model=int(cfg["d_model"]),
            n_heads=int(cfg["n_heads"]),
            d_ff=int(cfg["d_ff"]),
            seed=int(cfg.get("seed", self.config.seed)),
        )
        arch_loaded = (
            loaded_cfg.vocab_size,
            loaded_cfg.context_len,
            loaded_cfg.d_model,
            loaded_cfg.n_heads,
            loaded_cfg.d_ff,
        )
        arch_self = (
            self.config.vocab_size,
            self.config.context_len,
            self.config.d_model,
            self.config.n_heads,
            self.config.d_ff,
        )
        if arch_loaded != arch_self:
            raise ValueError("checkpoint config does not match model architecture")
        self.e_tok = _copy_mat(weights["e_tok"])
        self.e_pos = _copy_mat(weights["e_pos"])
        self.rms1_g = _copy_vec(weights["rms1_g"])
        self.w_q = _copy_mat(weights["w_q"])
        self.w_k = _copy_mat(weights["w_k"])
        self.w_v = _copy_mat(weights["w_v"])
        self.w_o = _copy_mat(weights["w_o"])
        self.rms2_g = _copy_vec(weights["rms2_g"])
        self.w_1 = _copy_mat(weights["w_1"])
        self.b_1 = _copy_vec(weights["b_1"])
        self.w_2 = _copy_mat(weights["w_2"])
        self.b_2 = _copy_vec(weights["b_2"])
        self.rms_f_g = _copy_vec(weights["rms_f_g"])
        self.b_out = _copy_vec(weights["b_out"])
        self._opt_step = int(payload.get("opt_step", 0))
        self._m = [([0.0] * len(buf)) for buf in self._flat_param_buffers()]
        self._v = [([0.0] * len(buf)) for buf in self._flat_param_buffers()]


def _copy_vec(raw: Any) -> list[float]:
    if not isinstance(raw, list):
        raise ValueError("expected float vector list")
    items: list[Any] = list(raw)  # pyright: ignore[reportUnknownArgumentType]
    return [float(x) for x in items]


def _copy_mat(raw: Any) -> list[list[float]]:
    if not isinstance(raw, list):
        raise ValueError("expected matrix list")
    rows: list[Any] = list(raw)  # pyright: ignore[reportUnknownArgumentType]
    return [_copy_vec(row) for row in rows]


def _matmul(a: list[list[float]], b: list[list[float]]) -> list[list[float]]:
    cols = len(b[0])
    inner = len(b)
    return [[sum(row[k] * b[k][j] for k in range(inner)) for j in range(cols)] for row in a]


def _matmul_add_bias(a: list[list[float]], b: list[list[float]], bias: list[float]) -> list[list[float]]:
    cols = len(bias)
    inner = len(b)
    return [[sum(row[k] * b[k][j] for k in range(inner)) + bias[j] for j in range(cols)] for row in a]


def _matmul_right_t(a: list[list[float]], b: list[list[float]]) -> list[list[float]]:
    # Computes a @ b^T where a is [T, out] and b is [in, out].
    in_dim = len(b)
    out_dim = len(b[0])
    return [[sum(row[j] * b[k][j] for j in range(out_dim)) for k in range(in_dim)] for row in a]


def _accumulate_outer(left: list[list[float]], right: list[list[float]], out: list[list[float]]) -> None:
    # out += left^T @ right
    d_in = len(out)
    d_out = len(out[0])
    for t in range(len(left)):
        lt = left[t]
        rt = right[t]
        for i in range(d_in):
            li = lt[i]
            out_i = out[i]
            for j in range(d_out):
                out_i[j] += li * rt[j]
