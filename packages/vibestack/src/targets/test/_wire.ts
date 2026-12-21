import { expect } from "vitest";
import { readWireJson } from "../../machine.ts";

export interface StateCodec {
  encodeState(state: unknown): string;
  parseState(raw: unknown): unknown;
  encodeStoredState(state: unknown): string;
  parseStoredState(raw: unknown): unknown;
}

export function roundtrip(encode: (state: unknown) => string, parse: (raw: unknown) => unknown, state: unknown): unknown {
  const wire = encode(state);
  const parsed = parse(readWireJson(wire));
  expect(parsed).toEqual(state);
  expect(encode(parsed)).toBe(wire);
  return parsed;
}

export function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
