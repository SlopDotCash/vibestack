#!/usr/bin/env bash
set -euo pipefail
test "$(uname -s)-$(uname -m)" = Darwin-arm64
work="$(cd "$RUNNER_TEMP" && pwd -P)/bench"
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
cd "$work"
node --input-type=module - "$meta" <<'NODE'
import fs from "node:fs";
import {hash} from "node:crypto";
import assert from "node:assert/strict";
const dir=process.argv[2];
const {digests}=JSON.parse(fs.readFileSync(dir+"/control-pair.json","utf8"));
for(const [file,pair] of Object.entries(digests)){
  for(const [i,name] of ["reference","trial"].entries()){
    const f=name+"/"+file;
    assert.equal(fs.existsSync(f)?hash("sha256",fs.readFileSync(f)):null,pair[i],file);
  }
}
NODE
curl -fsSL --retry 3 -o dafny.zip 'https://github.com/dafny-lang/dafny/releases/download/v4.11.0/dafny-4.11.0-arm64-macos-13.zip'
echo 'c90c75e7d5db9c6ccbb7127840dfe43f0ac938b039a7ebed146d8ead383a572f  dafny.zip' | shasum -a 256 -c
unzip -q dafny.zip
export PATH="$work/dafny:$PATH"
echo "$work/dafny" >> "$GITHUB_PATH"
dafny --version
curl -fsSL --retry 3 -o evaluator.tar.gz 'https://github.com/quint-co/quint/releases/download/evaluator/v0.7.1/quint_evaluator-aarch64-apple-darwin.tar.gz'
echo '62a7b5226bbc73c738cce94a265b1f87d062e3d1b30a16f7210132f00d8b95b2  evaluator.tar.gz' | shasum -a 256 -c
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
    if [[ "$APP" == examples/* ]]; then
      cd "$APP"
      pnpm install --ignore-workspace --frozen-lockfile
      diff -rq ../../packages/vibestack/dist node_modules/vibestack/dist
      if [[ "$APP" == examples/order ]]; then diff -rq ../../packages/vibestack/assets/checked-ui node_modules/vibestack/assets/checked-ui; fi
      if [[ "$APP" == examples/fullstack ]]; then
        pnpm -s run gen
        pnpm -s run tokens
        pnpm -s run stories
      fi
    fi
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
Object.assign(recipe,{apps:[process.env.APP],tools:{dafny:"dafny/dafny",z3}});
fs.writeFileSync("recipe.json",JSON.stringify(recipe,null,2)+"\n",{flag:"wx"});
NODE
df -h .
