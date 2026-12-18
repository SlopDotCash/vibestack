import type { NumericKind } from "./types.ts";

export type ValueType =
  | { kind: "value"; name: string; flavor?: string; wide?: NumericKind }
  | { kind: "list" | "set"; item: ValueType }
  | { kind: "map"; key: string; wideKey?: NumericKind; value: ValueType };
export interface Field { name: string; type: ValueType }
export type Shape =
  | { kind: "literals"; values: string[]; of?: string }
  | { kind: "record"; fields: Field[] }
  | { kind: "instance" }
  | { kind: "variants"; key: string; variants: { name: string; fields: Field[] }[] }
  | { kind: "alias"; type: ValueType }
  | { kind: "checked"; predicate: string; type: ValueType; module: string }
  | { kind: "secret"; key: string; held: Shape };
export interface Declared { name: string; shape: Shape }
export interface Foreign { module: string; name: string }
export interface Parameter { name: string; type: string }
export interface Constant extends Parameter { doc: string }
export interface FunctionSignature { name: string; params: Parameter[]; paramsText: string; returnType: string; doc: string }
export interface MachineShape {
  state: string;
  sender?: string;
  output?: { type: string; item: ValueType };
  storageCodec: boolean;
}
export interface ModuleDeclarations {
  machine?: MachineShape;
  version: 1;
  types: Declared[];
  foreign: string[];
  foreignTypes: Map<string, Foreign>;
  consts: Constant[];
  funs: FunctionSignature[];
  usesBigInt: boolean;
}

export function declarations(imports: { module: string; types: string[] }[] = []): ModuleDeclarations {
  const foreign: string[] = [];
  const foreignTypes = new Map<string, Foreign>();
  for (const { module, types } of imports) {
    const names = types.map((name) => {
      const alias = module + "_" + name;
      foreignTypes.set(alias, { module, name });
      return name + " as " + alias;
    });
    if (names.length) foreign.push('import type { ' + names.join(", ") + ' } from "./' + module + '.ts";');
  }
  return { version: 1, types: [], foreign, foreignTypes, consts: [], funs: [], usesBigInt: false };
}

export const declarationKey = (d: ModuleDeclarations) => JSON.stringify({ ...d, foreignTypes: [...d.foreignTypes] });
export const value = (name: string, flavor?: string): ValueType => ({ kind: "value", name, ...(flavor ? { flavor } : {}) });
export const description = (raw: string) => raw.trim().replace(/^\/\*\*/, "").replace(/\*\/$/, "")
  .split(/\r?\n/).map((line) => line.replace(/^\s*\* ?/, "")).join(" ").replace(/\s+/g, " ").trim();

export function signature(name: string, params: Parameter[], returnType: string, doc = ""): FunctionSignature {
  const paramsText = params.map((p) => p.name + ": " + p.type).join(", ");
  return { name, params, paramsText, returnType, doc: description(doc) };
}

export function functionsOf(module: ModuleDeclarations | undefined) {
  const fn = (name: string, params: Parameter[], result: string, doc: string) => {
    const f = signature(name, params, result, doc);
    module?.funs.push(f);
    return "export function " + f.name + "(" + f.paramsText + "): " + f.returnType + " {";
  };
  const constant = (name: string, type: string, doc: string) => {
    module?.consts.push({ name, type, doc: description(doc) });
    return "export const " + name + ": " + type;
  };
  return { fn, constant };
}

export function references(shape: Shape): string[] {
  const names = (t: ValueType): string[] => t.kind === "value" ? [t.name] : t.kind === "map" ? [t.key, ...names(t.value)] : names(t.item);
  switch (shape.kind) {
    case "secret": return references(shape.held);
    case "alias": case "checked": return names(shape.type);
    case "literals": return shape.of ? [shape.of] : [];
    case "record": return shape.fields.flatMap((f) => names(f.type));
    case "variants": return shape.variants.flatMap((v) => v.fields.flatMap((f) => names(f.type)));
    case "instance": return [];
  }
}

export function typeText(t: ValueType, marked = true): string {
  switch (t.kind) {
    case "value": return t.flavor ? t.name + " & { readonly __named?: " + JSON.stringify(t.flavor) + " }" : t.name;
    case "list": return typeText(t.item, marked) + "[]";
    case "set": return (marked ? "/* set */ " : "") + typeText(t.item, false) + "[]";
    case "map": return "Record<" + t.key + ", " + typeText(t.value, marked) + ">";
  }
}

export function declareType({ name, shape }: Declared): string {
  const fields = (fs: Field[]) => fs.map((f) => f.name + ": " + typeText(f.type));
  const variants = (s: Extract<Shape, { kind: "variants" }>) => s.variants.map((v) =>
    "{ " + [s.key + ": " + JSON.stringify(v.name), ...fields(v.fields)].join("; ") + " }");
  const body = (s: Shape): string => {
    switch (s.kind) {
      case "record": return "{ " + fields(s.fields).join("; ") + " }";
      case "variants": return variants(s).join(" | ");
      case "literals": {
        const members = s.values.map((v) => JSON.stringify(v)).join(" | ");
        return s.of ? "Extract<" + s.of + ", " + members + ">" : members;
      }
      case "alias": return typeText(s.type);
      case "checked": return "Checked<" + JSON.stringify(s.module + "." + s.predicate) + ", " + typeText(s.type) + ">";
      case "secret": return "Secret<" + JSON.stringify(s.key) + ", " + body(s.held) + ">";
      case "instance": throw new Error("instances are declared with their reflected values");
    }
  };
  if (shape.kind === "record") return "export interface " + name + " " + body(shape);
  if (shape.kind === "variants") return "export type " + name + " =\n  | " + variants(shape).join("\n  | ") + ";";
  return "export type " + name + " = " + body(shape) + ";";
}
