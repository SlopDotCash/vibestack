import { digest } from "./util.ts";

const BIGINT_TAG = "$vsBigInt";
const MAP_TAG = "$vsMap";
const SET_TAG = "$vsSet";
const OBJ_TAG = "$vsObj";
const NUM_TAG = "$vsNum";

export function encodeCachedValue(value: unknown): unknown {
  if (typeof value === "bigint") return { [BIGINT_TAG]: value.toString() };
  if (typeof value === "number" && (!Number.isFinite(value) || Object.is(value, -0))) return { [NUM_TAG]: Object.is(value, -0) ? "-0" : String(value) };
  if (Array.isArray(value)) return value.map(encodeCachedValue);
  if (value instanceof Map) {
    return { [MAP_TAG]: [...value.entries()].map(([k, v]) => [encodeCachedValue(k), encodeCachedValue(v)]) };
  }
  if (value instanceof Set) {
    return { [SET_TAG]: [...value.values()].map(encodeCachedValue) };
  }
  if (value !== null && typeof value === "object") {
    const entries = Object.entries(value).filter(([, v]) => v !== undefined);
    const out = Object.fromEntries(entries.map(([k, v]) => [k, encodeCachedValue(v)]));
    if (Object.getPrototypeOf(value) === null) return { [OBJ_TAG]: [out] };
    if (entries.length === 1 && (entries[0]![0] === BIGINT_TAG || entries[0]![0] === MAP_TAG || entries[0]![0] === SET_TAG || entries[0]![0] === OBJ_TAG || entries[0]![0] === NUM_TAG)) {
      return { [OBJ_TAG]: out };
    }
    return out;
  }
  return value;
}

export function decodeCachedValue(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(decodeCachedValue);
  if (value !== null && typeof value === "object") {
    const rec = value as Record<string, unknown>;
    const keys = Object.keys(rec);
    if (keys.length === 1) {
      const only = keys[0]!;
      if (only === BIGINT_TAG && typeof rec[only] === "string") return BigInt(rec[only]);
      if (only === NUM_TAG && typeof rec[only] === "string") return Number(rec[only]);
      if (only === MAP_TAG && Array.isArray(rec[only])) {
        return new Map((rec[only] as [unknown, unknown][]).map(([k, v]) => [decodeCachedValue(k), decodeCachedValue(v)]));
      }
      if (only === SET_TAG && Array.isArray(rec[only])) {
        return new Set((rec[only] as unknown[]).map(decodeCachedValue));
      }
      if (only === OBJ_TAG) {
        const payload = rec[only];
        const dictionary = Array.isArray(payload);
        const fields = dictionary ? payload[0] : payload;
        if ((dictionary && payload.length !== 1) || !fields || typeof fields !== "object" || Array.isArray(fields)) throw new TypeError("Invalid cached trace object");
        const result = Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, decodeCachedValue(v)]));
        return dictionary ? Object.assign(Object.create(null), result) : result;
      }
    }
    return Object.fromEntries(Object.entries(rec).map(([k, v]) => [k, decodeCachedValue(v)]));
  }
  return value;
}

export const traceDigest = (value: unknown) => digest(JSON.stringify(encodeCachedValue(value)));
