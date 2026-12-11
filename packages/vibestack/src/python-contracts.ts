import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { onPath } from "./run.ts";

export interface PythonContract {
  dfy: string;
  lines: string[];
  requires: number;
}

const lower = String.raw`
import ast, io, json, sys, tokenize

def reject(msg, node=None):
    line = getattr(node, "lineno", 1)
    raise SystemExit(f"{line}: {msg}")

def annotation(node):
    if not isinstance(node, ast.Name) or node.id not in ("int", "bool"):
        reject("expected an int or bool annotation", node)
    return node.id

def expr(node, names):
    def sub(x):
        return expr(x, names)
    if isinstance(node, ast.Name) and node.id in names:
        return names[node.id]
    if isinstance(node, ast.Constant) and type(node.value) in (int, bool):
        return str(node.value).lower()
    if isinstance(node, ast.BinOp):
        a, b = sub(node.left), sub(node.right)
        op = {ast.Add: "+", ast.Sub: "-", ast.Mult: "*"}.get(type(node.op))
        if op:
            return f"({a} {op} {b})"
        if isinstance(node.op, (ast.FloorDiv, ast.Mod)):
            fn = "PyDiv" if isinstance(node.op, ast.FloorDiv) else "PyMod"
            helpers.add(fn)
            return f"{fn}({a}, {b})"
    if isinstance(node, ast.UnaryOp) and isinstance(node.op, (ast.Not, ast.USub)):
        return ("(!" if isinstance(node.op, ast.Not) else "(-") + sub(node.operand) + ")"
    if isinstance(node, ast.BoolOp):
        op = " && " if isinstance(node.op, ast.And) else " || "
        return "(" + op.join(map(sub, node.values)) + ")"
    if isinstance(node, ast.Compare):
        left, terms = sub(node.left), []
        for cmp, rhs in zip(node.ops, node.comparators):
            op = {ast.Eq: "==", ast.NotEq: "!=", ast.Lt: "<", ast.Gt: ">", ast.LtE: "<=", ast.GtE: ">="}.get(type(cmp))
            if not op:
                reject("unsupported comparison", node)
            right = sub(rhs)
            terms.append(f"({left} {op} {right})")
            left = right
        return "(" + " && ".join(terms) + ")"
    if isinstance(node, ast.IfExp):
        return f"(if {sub(node.test)} then {sub(node.body)} else {sub(node.orelse)})"
    reject(f"unsupported Python expression {ast.dump(node, include_attributes=False)[:120]}", node)

def block(stmts, names):
    if not stmts:
        reject("every branch must return a value")
    first, *rest = stmts
    if isinstance(first, ast.Return) and first.value and not rest:
        return expr(first.value, names)
    if isinstance(first, ast.If) and not (rest and first.orelse):
        cond = expr(first.test, names)
        yes, no = block(first.body, names), block(first.orelse or rest, names)
        return f"(if {cond} then {yes} else {no})"
    reject("only return and complete if/elif/else branches are supported", first)

data = sys.stdin.buffer.read()
if tokenize.detect_encoding(io.BytesIO(data).readline)[0] != "utf-8":
    reject("contracts require UTF-8 Python source")
source = data.decode("utf-8").replace("\r\n", "\n").replace("\r", "\n")
notes = {t.start[0]: t.string for t in tokenize.generate_tokens(io.StringIO(source).readline)
         if t.type == tokenize.COMMENT and t.string.startswith("#@")}
if not notes:
    print("null")
    sys.exit(0)
compile(source, "<contract>", "exec")
tree = ast.parse(source)
seen, helpers, lines, out, required = set(), set(), [], [], 0
for fn in tree.body:
    if not isinstance(fn, ast.FunctionDef) or fn.decorator_list or getattr(fn, "type_params", []):
        reject("a contracted module must contain only plain functions", fn)
    args = fn.args
    if fn.name in seen or fn.name in ("int", "bool") or args.vararg or args.kwarg or args.defaults or args.kwonlyargs:
        reject("expected a unique function and required positional parameters", fn)
    seen.add(fn.name)
    params = args.posonlyargs + args.args
    names = {p.arg: f"p{i}" for i, p in enumerate(params)}
    if "result" in names:
        reject("result is reserved for the return value", fn)
    ret = annotation(fn.returns)
    signature = ", ".join(f"{names[p.arg]}: {annotation(p.annotation)}" for p in params)
    name = f"Py{len(seen)}"
    call = f"{name}({', '.join(names.values())})"
    lines.append(f"def {fn.name}({ast.unparse(args)}) -> {ret}")
    pre, post = [], []
    for lineno in range(fn.lineno + 1, fn.body[0].lineno):
        if lineno not in notes:
            continue
        note = notes.pop(lineno)
        fields = note[2:].strip().split(maxsplit=1)
        if len(fields) != 2 or fields[0] not in ("requires", "ensures") or "#" in fields[1]:
            raise SystemExit(f"{lineno}: expected #@ requires or #@ ensures with one expression")
        kind, text = fields
        formula = ast.parse(text, mode="eval").body
        ast.increment_lineno(formula, lineno - 1)
        lines.append(f"{fn.name}: {note}")
        if kind == "requires":
            pre.append("  requires " + expr(formula, names))
        else:
            post.append("  ensures " + expr(formula, dict(names, result=call)))
    if not post:
        reject("missing #@ ensures before the first statement of " + fn.name, fn)
    required += len(pre)
    if pre:
        feasible = " && ".join("(" + p.removeprefix("  requires ") + ")" for p in pre)
        if signature:
            kinds = {"int": "PyInt", "bool": "PyBool"}
            terms = [f"{kinds[annotation(p.annotation)]}({names[p.arg]})" for p in params]
            feasible = f"exists {signature} :: " + " && ".join([*terms, feasible])
        out.extend([f"lemma {name}_feasible_ensures()", "  ensures " + feasible, "{", "}", ""])
    out.extend([f"function {name}({signature}): {ret}", *pre, "{", "  " + block(fn.body, names), "}", "",
                f"lemma {name}_ensures({signature})", *pre, *post, "{", "}", ""])
if notes or not seen:
    raise SystemExit(f"{min(notes, default=1)}: unconsumed Python contract")
if required:
    out.extend(["ghost predicate PyInt(x: int) { true }", "ghost predicate PyBool(x: bool) { true }", ""])
for name, body in [("PyDiv", "if y < 0 then (-x) / (-y) else x / y"),
                   ("PyMod", "if y < 0 then -((-x) % (-y)) else x % y")]:
    if name in helpers:
        out.extend([f"function {name}(x: int, y: int): int", "  requires y != 0", "{", "  " + body, "}", ""])
print(json.dumps(dict(dfy="\n".join(out), lines=lines, requires=required)))
`;

export function pythonContract(root: string, owner: string, file: string, code: string): PythonContract | undefined {
  const win = process.platform === "win32";
  const local = [owner, root].flatMap((dir) => ["python3", "python"].map((name) =>
    path.join(dir, ".venv", win ? "Scripts" : "bin", win ? `${name}.exe` : name)));
  const python = local.find((exe) => fs.existsSync(exe)) ?? onPath("python3") ?? onPath("python");
  if (!python) throw new Error(`${file}: Python 3 is required to parse #@ contracts`);
  const run = spawnSync(python, ["-I", "-B", "-S", "-c", lower], {
    cwd: owner, input: code, encoding: "utf8", timeout: 15_000, maxBuffer: 8 * 1024 * 1024,
  });
  if (run.status !== 0) throw new Error(`${file}:${run.error?.message ?? run.stderr.trim()}`);
  const data = JSON.parse(run.stdout) as Partial<PythonContract> | null;
  if (data === null) return undefined;
  if (!data || typeof data.dfy !== "string" || !data.dfy || !Array.isArray(data.lines)
      || !data.lines.every((line) => typeof line === "string") || typeof data.requires !== "number") {
    throw new Error(`${file}: invalid Python contract translation`);
  }
  return { dfy: data.dfy, lines: data.lines, requires: data.requires };
}
