import { execFile } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import process from "node:process";
import { promisify } from "node:util";
import { build as esbuild } from "esbuild";
import { build as viteBuild } from "vite";
import { verifyPageFiles } from "../pack-page.ts";

const execFileAsync = promisify(execFile);

const studioDir = path.resolve(import.meta.dirname, "..");
const packagesDir = path.resolve(studioDir, "..");
const distDir = path.join(studioDir, "dist");
const pageDir = path.join(distDir, "page");
const serverOut = path.join(distDir, "server.mjs");
const scratchDir = path.join(studioDir, ".vibe", "server-build");
const compiledOutDir = path.join(scratchDir, "out");
const declarationsDir = path.join(scratchDir, "declarations");
const buildTsconfig = path.join(scratchDir, "tsconfig.json");
const buildInfo = path.join(scratchDir, "build.tsbuildinfo");
const requireFromStudio = createRequire(path.join(studioDir, "package.json"));

function resolveVibelangBin() {
  const pkgPath = requireFromStudio.resolve("vibelang/package.json");
  const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
  const rel = typeof pkg.bin === "string" ? pkg.bin : pkg.bin?.vibelang;
  if (!rel) throw new Error(`vibelang package at ${pkgPath} declares no bin entry`);
  return path.resolve(path.dirname(pkgPath), rel);
}

fs.mkdirSync(distDir, { recursive: true });
fs.mkdirSync(scratchDir, { recursive: true });

function pruneStaleCompiled(dir, rootDir, sourceExts) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      pruneStaleCompiled(abs, rootDir, sourceExts);
      if (fs.readdirSync(abs).length === 0) fs.rmdirSync(abs);
      continue;
    }
    if (!/\.(?:js|d\.ts|js\.map|d\.ts\.map)$/.test(entry.name)) continue;
    const rel = path.relative(rootDir, abs).replace(/(?:\.d\.ts(?:\.map)?|\.js(?:\.map)?)$/, "");
    const pureSource = rel.replace(/(\.vibex?)\.pure$/, "$1");
    if (pureSource !== rel && fs.existsSync(path.join(packagesDir, pureSource))) {
      if (rootDir === declarationsDir && !fs.existsSync(path.join(compiledOutDir, rel + ".js"))) {
        fs.rmSync(buildInfo, { force: true });
      }
      continue;
    }
    if (!sourceExts.some((ext) => fs.existsSync(path.join(packagesDir, rel + ext)))) {
      fs.rmSync(abs, { force: true });
    }
  }
}

function copyStdSpecs(srcDir, destDir) {
  fs.rmSync(destDir, { recursive: true, force: true });
  fs.cpSync(srcDir, destDir, { recursive: true });
}

pruneStaleCompiled(compiledOutDir, compiledOutDir, [".ts", ".tsx", ".vibe", ".vibex"]);
pruneStaleCompiled(declarationsDir, declarationsDir, [".vibe", ".vibex", ".ts", ".tsx"]);

const tsconfig = {
  compilerOptions: {
    target: "es2023",
    module: "nodenext",
    strict: true,
    incremental: true,
    tsBuildInfoFile: buildInfo,
    outDir: compiledOutDir,
    rootDir: packagesDir,
    rewriteRelativeImportExtensions: true,
    erasableSyntaxOnly: true,
    skipLibCheck: true,
    types: ["node"],
    lib: ["es2023", "dom", "dom.iterable"],
    rootDirs: [packagesDir, declarationsDir],
  },
  include: [
    path.join(studioDir, "src", "main.vibe"),
    path.join(studioDir, "gen", "*.vibe"),
  ],
  vibe: {
    sidecarDir: declarationsDir,
  },
};
const tsconfigText = JSON.stringify(tsconfig, null, 2) + "\n";
if (!fs.existsSync(buildTsconfig) || fs.readFileSync(buildTsconfig, "utf8") !== tsconfigText) {
  fs.writeFileSync(buildTsconfig, tsconfigText);
}

const { stdout, stderr } = await execFileAsync(process.execPath, [resolveVibelangBin(), "-p", buildTsconfig], {
  cwd: studioDir,
  maxBuffer: 16 * 1024 * 1024,
});
if (stdout) process.stdout.write(stdout);
if (stderr) process.stderr.write(stderr);

const mainEntry = path.join(compiledOutDir, "studio", "src", "main.js");
if (!fs.existsSync(mainEntry)) {
  throw new Error(`Expected compiled Studio entry at ${mainEntry}`);
}

process.env.STUDIO_VIBE_OUT = compiledOutDir;

const buildPageTask = async () => {
  await viteBuild({ configFile: path.join(studioDir, "vite.config.ts") });
  verifyPageFiles(pageDir);
};

const buildServerTask = async () => {
  const tools = path.join(packagesDir, "vibestack");
  for (const runtime of ["conformance.ts", "machine.ts"]) fs.copyFileSync(path.join(tools, "src", runtime), path.join(distDir, runtime));
  const lsc = createRequire(path.join(tools, "package.json")).resolve("lemmascript/package.json");
  const options = {
    nodePaths: [path.join(tools, "node_modules")],
    bundle: true,
    define: { "import.meta.main": "false", "import.meta.bundledStudio": "true" },
    minify: true,
    keepNames: true,
    platform: "node",
    format: "esm",
    target: "node26",
    external: ["node:*"],
    plugins: [{
      name: "quint-typescript",
      setup(build) {
        build.onLoad({ filter: /[/\\]@informalsystems[/\\]quint[/\\]dist[/\\]src[/\\]rust[/\\]/ }, ({ path: file }) => {
          if (!["commandWrapper.js", "invariantsReporter.js", "replServerWrapper.js"].includes(path.basename(file))) {
            throw new Error("Unexpected Quint backend import: " + file);
          }
          return {
            contents: 'function unavailable() { throw new Error("Studio runs Quint only in TypeScript"); }\n' +
              "export { unavailable as CommandWrapper, unavailable as ReplServerWrapper, unavailable as findViolatedInvariants };",
          };
        });
      },
    }],
    banner: {
      js: [
        "#!/usr/bin/env node",
        'import { createRequire as __studioCreateRequire } from "node:module";',
        "const require = __studioCreateRequire(import.meta.url);",
        "const __filename = import.meta.filename, __dirname = import.meta.dirname;",
      ].join("\n"),
    },
    logLevel: "warning",
  };
  await esbuild({
    ...options,
    entryPoints: [path.join(studioDir, "scripts", "lemmascript.mjs")],
    alias: { "ts-morph": createRequire(lsc).resolve("ts-morph") },
    outfile: path.join(distDir, "lemmascript.mjs"),
  });
  await esbuild({ ...options, entryPoints: [mainEntry], outfile: serverOut });

  fs.chmodSync(serverOut, 0o755);
};

await Promise.all([buildPageTask(), buildServerTask()]);
const stdSource = path.join(packagesDir, "vibestack", "src", "std");
if (fs.existsSync(stdSource)) {
  copyStdSpecs(stdSource, path.join(distDir, "std"));
}
