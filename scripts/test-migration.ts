import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { cliMilestones, cliMigrations, migrationEvidence } from "../src/data/migration.ts";
import { project } from "../src/data/project.ts";
import { publishedCompiler } from "../src/data/releases.ts";
import { exampleCompatibility } from "../src/data/compatibility.ts";

test("CLI migration milestones are pinned to nineteen published prereleases", () => {
  assert.deepEqual(cliMilestones.map(item => item.tag), [
    project.tag, "v0.0.5-alpha.2", "v0.0.5-alpha.3", "v0.0.5-alpha.4", "v0.0.5-alpha.5", "v0.0.6-alpha.1", "v0.0.6-alpha.2", "v0.0.6-alpha.4", "v0.0.6-alpha.17", "v0.0.6-alpha.18", "v0.0.6-alpha.19", "v0.0.6-alpha.20", "v0.0.7-alpha.1", "v0.0.7-alpha.2", "v0.0.7-alpha.3", "v0.0.7-alpha.4", "v0.0.7-alpha.5", "v0.0.8-alpha.1", publishedCompiler.tag,
  ]);
  assert.equal(new Set(cliMilestones.map(item => item.tag)).size, cliMilestones.length);
  for (const item of cliMilestones) {
    assert.match(item.sourceCommit, /^[0-9a-f]{40}$/);
    assert.equal(item.evidence, project.repo + "/releases/tag/" + item.tag);
    assert(item.title && item.execution && item.validation && item.additional);
  }
  assert.equal(cliMilestones[0]?.sourceCommit, project.source);
  assert.equal(cliMilestones[3]?.sourceCommit, "79141329176f5dce51457e90a6652902f6432135");
  assert.equal(cliMilestones[7]?.sourceCommit, "f04be0758cbce405ddcdb229699b0ff83c09d207");
  assert.equal(cliMilestones[8]?.sourceCommit, "7831a37939965f557ce746e1d86bf82d3d629f74");
  assert.equal(cliMilestones[9]?.sourceCommit, "84d8de05968a488773e7c5b6eda1376d8957553c");
  assert.equal(cliMilestones[10]?.sourceCommit, "e534e73a81c9500e3aef9f3d51cafa0bc7bbcf75");
  assert.equal(cliMilestones[16]?.sourceCommit, "e36ad4164244742bdfea65465783e274686dacda");
  assert.equal(cliMilestones[17]?.sourceCommit, "1fb543716cdac3ecf99d271a071c3129cfc6ab86");
  assert.equal(cliMilestones[18]?.sourceCommit, publishedCompiler.sourceCommit);
  assert.match(cliMilestones[17].additional, /MapKey/);
  assert.equal(cliMilestones[12]?.sourceCommit, "996bd5b83c8cb26e98637563729f67bdacc61cd4");
  assert.equal(cliMilestones[13]?.sourceCommit, "638dc4c227f34f1c660be66834bcc0cbdb22dec8");
  assert.match(cliMilestones[13].additional, /native-object/);
  assert.equal(cliMilestones[14]?.sourceCommit, "44a3bb0a91e67570e46ce058a3f6211f8e5db0f5");
  assert.match(cliMilestones[14].additional, /generic specialization/);
  assert.equal(cliMilestones[15]?.sourceCommit, "e620bdcb512fbe909b08f1b4cc625865e4cdf339");
  assert.match(cliMilestones[15].additional, /scarp bigint/);
  assert.match(cliMilestones[16].additional, /tensor/);
  assert.equal(migrationEvidence.publishedRelease, publishedCompiler.release);
  assert(migrationEvidence.projectWorkflow.includes(publishedCompiler.sourceCommit));
});

test("only CI-verified fixture releases receive the fixture-tested label", () => {
  const tested = cliMilestones.filter(item => item.fixtureTested);
  assert.deepEqual(tested.map(item => item.tag), exampleCompatibility.versions.map(item => item.tag));
  assert.deepEqual(tested.map(item => item.sourceCommit),
    exampleCompatibility.versions.map(item => item.sourceCommit));
  assert.equal(exampleCompatibility.fixtureNames.length, 3);
});

test("migration guidance preserves the runtime/static distinction", () => {
  assert.equal(cliMilestones[0]?.execution, "scarp run hello.srp");
  assert.equal(cliMilestones[1]?.validation, "scarp check hello.srp");
  assert.equal(cliMilestones[2]?.execution, "scarp exec hello.srp");
  assert.equal(cliMilestones[2]?.validation, "scarp verify hello.srp");
  assert(!cliMilestones[2]?.additional.includes("create DIRECTORY"));
  assert(cliMilestones[3]?.additional.includes("create DIRECTORY"));
  assert(cliMilestones[3]?.additional.includes("launch DIRECTORY"));
  assert(cliMilestones[4]?.additional.includes("project") || cliMilestones[4]?.additional.includes("Project"));
  assert(cliMilestones[4]?.inspection.includes("PROJECT_DIRECTORY"));
  assert.equal(cliMilestones[8]?.tag, "v0.0.6-alpha.17");
  assert.equal(cliMilestones[9]?.tag, "v0.0.6-alpha.18");
  assert.equal(cliMilestones[10]?.tag, "v0.0.6-alpha.19");
  assert.equal(cliMilestones[18]?.tag, publishedCompiler.tag);
  assert.equal(cliMilestones[18]?.inspection, "scarp inspect modules --affected=ID --json PROJECT_DIRECTORY");
  assert.match(cliMilestones[18]?.additional ?? "", /INDEX\/TOTAL test shards/);
  assert(cliMilestones[11]?.additional.includes("declarative scarp.project v2"));
  assert.equal(cliMilestones[10]?.execution, "scarp exec");
  assert(cliMilestones[10]?.inspection.includes("PROJECT_DIRECTORY"));
  assert(cliMilestones[10]?.inspection.includes("symbols"));
  assert(cliMilestones[4]?.additional.includes("no compile CLI"));
  assert(cliMilestones[9]?.additional.includes("array_set"));
  assert(cliMilestones[9]?.additional.includes("empty numerical windows"));
  assert(cliMilestones[9]?.additional.includes("No cycle collector"));
  assert(cliMilestones[10]?.additional.includes("TypeRegistry::accepts_callable"));
  assert(cliMilestones[10]?.additional.includes("HostInvocationLedger"));
  assert(cliMilestones[10]?.additional.includes("No first-class source-level function values"));
  assert.equal(cliMilestones[6]?.tag, "v0.0.6-alpha.2");
  assert.equal(new Set(cliMigrations.map(item => item.id)).size, cliMigrations.length);
  const validation = cliMigrations.find(item => item.id === "validate");
  assert(validation && !validation.equivalent);
  assert.match(validation.meaning, /Not equivalent/);
  assert.match(validation.meaning, /runtime paths/);
  assert.match(validation.meaning, /statically/);
  assert(cliMigrations.find(item => item.id === "modules")?.meaning.includes("alpha.2"));
});


test("alpha.8 project migrations distinguish legacy and declarative formats", async () => {
  const init = cliMigrations.find(item => item.id === "project-init");
  const execute = cliMigrations.find(item => item.id === "project-execution");
  const metadata = cliMigrations.find(item => item.id === "project-metadata");
  assert(init && execute && metadata);
  assert.equal(init.current, "scarp init hello-world");
  assert.equal(init.equivalent, true);
  assert.match(init.meaning, /Scarp.project/);
  assert.match(init.meaning, /scarp.project/);
  assert.equal(execute.current, "scarp run hello-world");
  assert.equal(execute.equivalent, false);
  assert.equal(metadata.equivalent, false);
  assert.match(metadata.meaning, /without executing code/);
  for (const href of [migrationEvidence.declarativeProjects, migrationEvidence.projectTesting]) {
    assert(href.includes(publishedCompiler.sourceCommit));
  }
  assert.match(migrationEvidence.projectWorkflowCI, /test-project-workflow.ts$/);
  const guide = await readFile("src/pages/migration.tsx", "utf8");
  assert(guide.includes('id="alpha8-projects"'));
  assert(guide.includes('id="alpha8-tests"'));
  assert(guide.includes("scarp init calculator"));
  assert(guide.includes("scarp test --require-tests calculator"));
  assert(guide.includes("renaming the old"));
  assert(guide.includes("migrationEvidence.projectWorkflowCI"));
});
