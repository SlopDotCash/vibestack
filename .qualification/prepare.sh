#!/usr/bin/env bash
set -euo pipefail
work="$RUNNER_TEMP/bench"
meta="$GITHUB_WORKSPACE/.qualification"
test "$(node -p process.version)" = v26.13.0
test "$(pnpm --version)" = 10.24.0
test -x /usr/bin/time
mkdir "$work"
for pair in workload:3 reference:2 trial:1; do
  name=${pair%:*}
  tree=$(git rev-parse "HEAD~${pair#*:}^{tree}")
  test "$tree" = "$(node -p "require('./.qualification/pins.json').$name")"
  echo "$name $tree"
  mkdir "$work/$name"
  git archive --mtime=@1797465600 "$tree" | tar -x -C "$work/$name"
done
test "$(git diff --name-only 'HEAD~2^{tree}' 'HEAD~1^{tree}')" = packages/vibestack/src/simulator.ts
cd "$work"
node --input-type=module - "$meta" <<'NODE'
import fs from "node:fs";
import {hash} from "node:crypto";
import assert from "node:assert/strict";
const dir=process.argv[2];
const expected=JSON.parse(fs.readFileSync(dir+"/executors.json","utf8"));
for(const name of ["reference","trial"]){
  const f=name+"/packages/vibestack/src/simulator.ts";
  assert.equal(hash("sha256",fs.readFileSync(f)),expected[name],f);
}
NODE
curl -fsSL --retry 3 -o dafny.zip 'https://github.com/dafny-lang/dafny/releases/download/v4.11.0/dafny-4.11.0-x64-ubuntu-22.04.zip'
echo 'a46a9ff7cdd720f7955854c78e95df13f4cfe6b80691b05f8654fe19e8267179  dafny.zip' | sha256sum --check --strict
unzip -q dafny.zip
export PATH="$work/dafny:$PATH"
echo "$work/dafny" >> "$GITHUB_PATH"
dafny --version
curl -fsSL --retry 3 -o evaluator.tar.gz 'https://github.com/quint-co/quint/releases/download/evaluator/v0.7.1/quint_evaluator-x86_64-unknown-linux-gnu.tar.gz'
echo 'ce0502bdef65dc26c242a9e56379a9bb26de6f3db38f0e3989339d46a542f5eb  evaluator.tar.gz' | sha256sum --check --strict
bin="$HOME/.quint/rust-evaluator-v0.7.1"
mkdir -p "$bin"
tar -xzf evaluator.tar.gz -C "$bin"
"$bin/quint_evaluator" --help >/dev/null
for side in reference trial; do
  (
    cd "$work/$side"
    pnpm install --ignore-scripts --frozen-lockfile
    test "$(node -p "require('./packages/vibestack/node_modules/@informalsystems/quint/dist/src/rust/binaryManager.js').QUINT_EVALUATOR_VERSION")" = v0.7.1
    pnpm all build vibestack#readme vibestack#checked-ui --concurrency=1
    for APP in $APPS; do
      if [[ "$APP" != examples/* ]]; then continue; fi
      cd "$work/$side/$APP"
      pnpm install --ignore-workspace --frozen-lockfile --package-import-method=clone-or-copy
      diff -rq ../../packages/vibestack/dist node_modules/vibestack/dist
      if [[ "$APP" == examples/order ]]; then diff -rq ../../packages/vibestack/assets/checked-ui node_modules/vibestack/assets/checked-ui; fi
      if [[ "$APP" == examples/fullstack ]]; then
        pnpm -s run gen
        pnpm -s run tokens
        pnpm -s run stories
      fi
    done
  )
done
z3=$(cd reference && node --input-type=module -e 'import {solver} from "./packages/vibestack/src/cache.ts";process.stdout.write((await solver()).path)')
test -x "$z3"
"$z3" -version
(cd reference && node packages/vibestack/src/spec.ts ci chromium both)
node --input-type=module - "$meta" "$z3" <<'NODE'
import fs from "node:fs";
const [folder,z3]=process.argv.slice(2);
const pins=JSON.parse(fs.readFileSync(folder+"/pins.json","utf8"));
const recipe=Object.fromEntries(Object.entries(pins).map(([root,id])=>[root,{root,id}]));
for(const app of process.env.APPS.split(" ")){
  const path=app.split("/").at(-1)+".json";
  fs.writeFileSync(path,JSON.stringify({...recipe,apps:[app],tools:{dafny:"dafny/dafny",z3}},null,2)+"\n",{flag:"wx"});
}
NODE
df -h .
