#!/usr/bin/env node
// Cross-platform runner for every automated check (mirrors tests/run.sh).
const { spawn, spawnSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const T = path.join(ROOT, "tests");
const BUILD = path.join(T, ".build");
const API = path.join(ROOT, "apps", "api");
const WEB = path.join(ROOT, "apps", "web");
const SENT_FILE = path.join(BUILD, "sent.jsonl");
const FAIL_FLAG = path.join(BUILD, "FAIL");

fs.rmSync(BUILD, { recursive: true, force: true });
fs.mkdirSync(path.join(BUILD, "web"), { recursive: true });

console.log("▶ compiling…");
const apiTsc = require.resolve("typescript/bin/tsc", { paths: [API, ROOT] });
const webTsc = require.resolve("typescript/bin/tsc", { paths: [WEB, ROOT] });
spawnSync(
  process.execPath,
  [apiTsc, "-p", "tsconfig.json", "--outDir", BUILD, "--rootDir", "src", "--noEmit", "false", "--declaration", "false"],
  { cwd: API, stdio: "ignore" }
);
spawnSync(
  process.execPath,
  [webTsc, "src/lib/shrinkImage.ts", "--outDir", path.join(BUILD, "web"), "--module", "commonjs", "--target", "ES2021", "--lib", "es2021,dom", "--skipLibCheck"],
  { cwd: WEB, stdio: "ignore" }
);

if (!fs.existsSync(path.join(BUILD, "main.js")) || !fs.existsSync(path.join(BUILD, "web", "shrinkImage.js"))) {
  console.error("compilation failed (did you run pnpm install?)");
  process.exit(1);
}

const children = [];
const cleanup = () => {
  for (const c of children) {
    try { c.kill(); } catch {}
  }
};
process.on("exit", cleanup);
process.on("SIGINT", () => { cleanup(); process.exit(130); });

const prov = spawn(process.execPath, [path.join(T, "fixtures", "email-provider.js")], {
  env: { ...process.env, SENT_FILE, FAIL_FLAG },
  stdio: "ignore",
});
children.push(prov);

const MIN = [path.join(T, "fixtures", "stub-min"), path.join(API, "node_modules")].join(path.delimiter);
const FULL = [path.join(T, "fixtures", "stub-full"), path.join(API, "node_modules")].join(path.delimiter);

let fail = 0;
function runSuite(name, script, nodePath) {
  const res = spawnSync(process.execPath, [script], {
    env: { ...process.env, SENT_FILE, FAIL_FLAG, ...(nodePath ? { NODE_PATH: nodePath } : {}) },
    encoding: "utf8",
  });
  const stdoutLines = (res.stdout || "").trim().split(/\r?\n/).filter(Boolean);
  const last = stdoutLines[stdoutLines.length - 1] || "";
  console.log(`  ${name.padEnd(14)} ${last}`);
  if (res.status !== 0) {
    const allLines = `${res.stdout || ""}\n${res.stderr || ""}`.split(/\r?\n/);
    for (const line of allLines) {
      if (/FAIL|CRASH|Error/.test(line)) console.log(`      ${line}`);
    }
    fail = 1;
  }
}

async function main() {
  await new Promise((r) => setTimeout(r, 500));

  console.log("▶ unit suites");
  for (const s of ["security", "accounts", "email", "validation", "analytics", "slugs"]) {
    fs.rmSync(SENT_FILE, { force: true });
    fs.rmSync(FAIL_FLAG, { force: true });
    runSuite(s, path.join(T, "suites", `${s}.test.js`), MIN);
  }
  runSuite("shrink", path.join(T, "suites", "shrink.test.js"));

  console.log("▶ real API over HTTP");
  fs.rmSync(SENT_FILE, { force: true });
  fs.rmSync(FAIL_FLAG, { force: true });

  const appLog = fs.openSync(path.join(BUILD, "app.log"), "w");
  const app = spawn(process.execPath, [path.join(BUILD, "main.js")], {
    env: {
      ...process.env,
      NODE_PATH: FULL,
      SENT_FILE,
      FAIL_FLAG,
      JWT_SECRET: "test-jwt",
      ANALYTICS_SECRET: "asecret",
      CRON_SECRET: "csecret",
      REVALIDATION_SECRET: "rsecret",
      WEB_URL: "http://localhost:3999",
      EMAIL_API_KEY: "k",
      EMAIL_FROM: "W <w@x.tn>",
      EMAIL_API_URL: "http://127.0.0.1:4010/send",
      NOTIFY_EMAIL: "walid@owner.tn",
      PORT: "4000",
    },
    stdio: ["ignore", appLog, appLog],
  });
  children.push(app);

  let ready = false;
  for (let i = 0; i < 40; i++) {
    try {
      const r = await fetch("http://127.0.0.1:4000/api/v1/health");
      if (r.ok || r.status === 503) { ready = true; break; }
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  if (!ready) {
    console.error("  API failed to start; see tests/.build/app.log");
  }

  runSuite("http", path.join(T, "suites", "http.test.js"), MIN);

  console.log("");
  console.log(fail === 0 ? "✔ all checks passed" : "✘ some checks failed");
  cleanup();
  process.exit(fail);
}

main();
