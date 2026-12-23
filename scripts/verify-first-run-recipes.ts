/**
 * Optional Windows/Linux/macOS software interoperability replay of the
 * first-run guide, using a caller-supplied already verified binary and only
 * files authored in a fresh sandbox directory. No downloads or user projects.
 */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { lstat, mkdir, mkdtemp, realpath, rm, writeFile } from "node:fs/promises";
import { isAbsolute, join, resolve, sep } from "node:path";
import { firstRunReceipt, guideCommands, type GuideCommandId } from "../src/data/first-run-guide.ts";

interface CommandResult {
  readonly stdout: string;
  readonly stderr: string;
  readonly code: number;
}

function command(binary: string, cwd: string, args: readonly string[]): CommandResult {
  const execution = spawnSync(binary, [...args], {
    cwd,
    shell: false,
    windowsHide: true,
    encoding: "utf8",
    timeout: 8000,
    maxBuffer: 256 * 1024,
    stdio: ["ignore", "pipe", "pipe"],
  });
  if (execution.error) { throw execution.error; }
  assert.equal(execution.signal, null, "Scarp recipe did not finish normally");
  assert.equal(typeof execution.status, "number");
  return { stdout: execution.stdout, stderr: execution.stderr, code: execution.status! };
}

function exactJson(result: CommandResult): Record<string, unknown> {
  assert.equal(result.code, 0);
  assert.equal(result.stderr, "");
  const value: unknown = JSON.parse(result.stdout);
  assert(value && typeof value === "object" && !Array.isArray(value));
  return value as Record<string, unknown>;
}

function recipe(binary: string, cwd: string, id: GuideCommandId): CommandResult {
  const definition = guideCommands[id];
  return command(binary, cwd, definition.args);
}

const manifest = [
  'project "first-run-receipt" {',
  '    version: "0.1.0"',
  '    entry: "src/main.srp"',
  '    type: "application"',
  '    dependencies {}',
  '}',
  '',
].join("\n");

async function fixture(work: string): Promise<void> {
  await mkdir(join(work, "src"));
  await mkdir(join(work, "tests"));
  await writeFile(join(work, "scarp.project"), manifest, { flag: "wx" });
  await writeFile(join(work, "hello.srp"), 'print("Hello from Scarp!");\n', { flag: "wx" });
  await writeFile(join(work, "src", "main.srp"), 'print("Verified fixture");\n', { flag: "wx" });
  await writeFile(join(work, "tests", "addition.srp"), "assert(2 + 3 == 5);\n", { flag: "wx" });
  await writeFile(join(work, "tests", "long-addition.srp"), "assert(4 + 3 == 7);\n", { flag: "wx" });
  await writeFile(join(work, "tests", "unrelated.srp"), "assert(true);\n", { flag: "wx" });
}

function runReplay(binary: string, work: string): void {
  const observedVersion = recipe(binary, work, "version");
  assert.equal(observedVersion.code, 0);
  assert.equal(observedVersion.stderr, "");
  assert.equal(observedVersion.stdout.trim(), "scarp " + firstRunReceipt.version);

  const platform = exactJson(recipe(binary, work, "diagnose"));
  assert.equal(platform.version, firstRunReceipt.version);
  assert.equal(platform.execution, "interpreter");
  assert.equal(platform.project_workflow, true);
  assert.match(recipe(binary, work, "guide-exec").stdout, /^Usage:\s*scarp exec/mu);
  assert.match(recipe(binary, work, "guide-test").stdout, /^Usage:\s*scarp test/mu);

  const information = exactJson(recipe(binary, work, "project-info"));
  assert.equal(information.name, "first-run-receipt");
  assert.equal(information.entry, "src/main.srp");
  assert.equal(information.manifest, "scarp.project");

  for (const id of ["verify-file", "project-verify"] as const) {
    assert.deepEqual(recipe(binary, work, id), { code: 0, stdout: "", stderr: "" });
  }
  const hello = recipe(binary, work, "exec-file");
  assert.deepEqual(hello, { code: 0, stdout: "Hello from Scarp!\n", stderr: "" });

  const all = exactJson(recipe(binary, work, "list-tests"));
  assert.equal(all.mode, "list");
  assert.equal(all.discovered, 3);
  assert.equal(all.failed, 0);
  assert.equal(all.passed, 0);
  assert.deepEqual(all.tests, [
    { path: "tests/addition.srp", status: "discovered" },
    { path: "tests/long-addition.srp", status: "discovered" },
    { path: "tests/unrelated.srp", status: "discovered" },
  ]);

  const filtered = exactJson(recipe(binary, work, "list-filter"));
  assert.equal(filtered.mode, "list");
  assert.equal(filtered.discovered, 2);
  assert.deepEqual(filtered.tests, [
    { path: "tests/addition.srp", status: "discovered" },
    { path: "tests/long-addition.srp", status: "discovered" },
  ]);

  const actual = exactJson(recipe(binary, work, "run-tests"));
  assert.equal(actual.mode, "run");
  assert.equal(actual.schema_version, 2);
  assert.equal(actual.discovered, 3);
  assert.equal(actual.passed, 3);
  assert.equal(actual.failed, 0);
}

async function removeOwned(work: string, base: string): Promise<void> {
  const finalLocation = await realpath(work);
  const ownedPrefix = base.endsWith(sep) ? base + "scarp-first-run-" : base + sep + "scarp-first-run-";
  const exact = process.platform === "win32" ? finalLocation.toLowerCase() : finalLocation;
  const prefix = process.platform === "win32" ? ownedPrefix.toLowerCase() : ownedPrefix;
  assert(exact.startsWith(prefix) && !exact.slice(prefix.length).includes(sep), "Refuse cleanup outside owned directory");
  await rm(finalLocation, { recursive: true, force: false });
}

const binary = process.env.SCARP_FIRST_RUN_BIN;
const scratch = process.env.SCARP_FIRST_RUN_WORK;
assert(binary && scratch && isAbsolute(binary) && isAbsolute(scratch),
  "Supply absolute SCARP_FIRST_RUN_BIN and SCARP_FIRST_RUN_WORK paths.");
const root = await realpath(resolve(scratch));
const executable = await lstat(binary);
assert(executable.isFile() && !executable.isSymbolicLink(), "Expected a verified local executable file.");
const pathBase = root.endsWith(sep) ? root : root + sep;
const owner = await mkdtemp(pathBase + "scarp-first-run-");

try {
  await fixture(owner);
  runReplay(binary, owner);
  console.log("PASS: exact Scarp " + firstRunReceipt.version +
    " first-run commands; static verify, source exec, and three project reports.");
} finally {
  await removeOwned(owner, root);
}
