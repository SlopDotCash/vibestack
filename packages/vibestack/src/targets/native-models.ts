import { isKind, type Spec } from "../parse.ts";
import type { EmitContext } from "./types.ts";

export function nativeModuleNames(specs: readonly Spec[]) {
  return new Set(specs.filter((spec) => !isKind(spec) && spec.file !== "std/num.md").map((spec) => spec.name));
}

export function nativeModels(ctx: EmitContext) {
  const names = nativeModuleNames(ctx.specs);
  return ctx.needed.flatMap((name) => {
    const model = ctx.models.get(name);
    return model && names.has(name) ? [model] : [];
  });
}
