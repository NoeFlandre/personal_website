import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, globSync, readFileSync } from "node:fs";
import { dirname, relative, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { readRepoFile, repoUrl } from "../helpers/repo-files.mjs";

const packageJson = JSON.parse(
  readFileSync(new URL("../../package.json", import.meta.url), "utf8")
);
const biomeConfig = JSON.parse(readFileSync(new URL("../../biome.json", import.meta.url), "utf8"));
const qualityPaths =
  "astro.config.mjs playwright.config.mjs public/toggle-theme.js scripts src tests";
const regularTestGlob = "tests/**/*.test.mjs";

function globToRegExp(glob) {
  let pattern = "";
  for (let index = 0; index < glob.length; index += 1) {
    if (glob.startsWith("**/", index)) {
      pattern += "(?:.*/)?";
      index += 2;
    } else if (glob[index] === "*") {
      pattern += "[^/]*";
    } else {
      pattern += glob[index].replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    }
  }
  return new RegExp(`^${pattern}$`);
}

function matchesAnyPattern(fileName, patterns) {
  return patterns.some((pattern) => globToRegExp(pattern).test(fileName));
}

const mutationIgnorePatterns = [
  ".astro/**",
  ".stryker-tmp/**",
  "coverage/**",
  "crap-report/**",
  "dist/**",
  "output/**",
  "public/assets/**",
  "public/generated/**",
  "reports/**",
];

const mutationSuites = JSON.parse(readRepoFile("config/mutation-suites.json"));
const sourceSuiteNames = Object.keys(mutationSuites).filter((name) => name.startsWith("source-"));

function isMutatedBy({ mutate }, fileName) {
  const excluded = mutate.filter((pattern) => pattern.startsWith("!"));
  return (
    matchesAnyPattern(
      fileName,
      mutate.filter((pattern) => !pattern.startsWith("!"))
    ) &&
    !matchesAnyPattern(
      fileName,
      excluded.map((pattern) => pattern.slice(1))
    )
  );
}

const originalSourceMutationPatterns = ["src/**/*.js", "src/**/*.ts", "src/**/*.mjs"];
const originalSourceMutationExclusions = [
  "src/content.config.ts",
  "src/pages/**/*.ts",
  "src/features/blog/og/**/*.js",
  "src/features/blog/og/**/*.ts",
  "src/utils/loadOgFonts.ts",
];

function trackedSourceFiles() {
  return execFileSync("git", ["ls-files", "-z", "src"], {
    cwd: fileURLToPath(new URL("../../", import.meta.url)),
    encoding: "utf8",
  })
    .split("\0")
    .filter((fileName) => /\.(?:js|ts|mjs)$/.test(fileName));
}

test("quality scripts cover the root config, public browser script, source, and tests", () => {
  assert.equal(packageJson.scripts.check, `biome check ${qualityPaths}`);
  assert.equal(packageJson.scripts["check:fix"], `biome check --write ${qualityPaths}`);
  assert.equal(packageJson.scripts.lint, `biome lint ${qualityPaths}`);
  assert.equal(packageJson.scripts["lint:fix"], `biome lint --write ${qualityPaths}`);
  assert.equal(packageJson.scripts.format, `biome format --write ${qualityPaths}`);
});

test("Biome scope excludes only generated public assets", () => {
  const publicExclusions = biomeConfig.files.includes.filter(
    (pattern) => pattern.startsWith("!") && pattern.includes("public")
  );

  assert.deepEqual(publicExclusions, ["!**/public/generated"]);
});

test("Biome schema matches the configured CLI version", () => {
  const biomeVersion = packageJson.devDependencies["@biomejs/biome"].replace(/^[^\d]*/, "");

  assert.equal(biomeConfig.$schema, `https://biomejs.dev/schemas/${biomeVersion}/schema.json`);
});

test("lint-staged includes mjs files", () => {
  assert.deepEqual(packageJson["lint-staged"]["*.{js,mjs,ts,tsx,json}"], [
    "biome check --write --files-ignore-unknown=true",
  ]);
  assert.equal(packageJson["lint-staged"]["*.{js,ts,tsx,json}"], undefined);
});

test("quality scripts expose coverage, CRAP, and mutation checks", () => {
  assert.match(packageJson.scripts["test:coverage"], /^c8 /);
  assert.match(
    packageJson.scripts["test:coverage"],
    /node --test(?: --test-concurrency=\d+)? "tests\/\*\*\/\*\.test\.mjs"/
  );
  assert.equal(
    packageJson.scripts["test:crap"],
    "npm run test:coverage && npm run test:crap:report"
  );
  assert.match(packageJson.scripts["test:crap:report"], /crap coverage\/c8\/coverage-final\.json/);
  assert.match(packageJson.scripts["test:crap:report"], /--json crap-report\/crap-report\.json/);
  assert.match(packageJson.scripts["test:crap:report"], /--html crap-report\/html/);
  assert.match(
    packageJson.scripts["test:crap:report"],
    /check-crap-score\.mjs crap-report\/crap-report\.json 6/
  );
  assert.equal(
    packageJson.scripts["test:mutation:source"],
    sourceSuiteNames.map((name) => `npm run test:mutation:${name}`).join(" && ")
  );
  for (const name of Object.keys(mutationSuites)) {
    assert.equal(
      packageJson.scripts[`test:mutation:${name}`],
      `MUTATION_SUITE=${name} stryker run config/stryker.config.mjs`
    );
  }
  assert.equal(
    packageJson.scripts["test:mutation"],
    "npm run test:mutation:source && npm run test:mutation:routes && npm run test:mutation:og && npm run test:mutation:content"
  );
  assert.equal(
    packageJson.scripts["test:quality"],
    "npm run test:coverage && npm run test:crap:report && npm run test:mutation"
  );
  assert.doesNotMatch(packageJson.scripts["test:quality"], /npm run test &&/);
});

test("regular test scripts use bounded file-level concurrency", () => {
  assert.equal(packageJson.scripts.test, `node --test --test-concurrency=4 "${regularTestGlob}"`);
  assert.equal(
    packageJson.scripts["test:coverage"],
    `c8 node --test --test-concurrency=4 "${regularTestGlob}"`
  );
});

test("regular test glob discovers at least one test file", () => {
  const discovered = globSync(regularTestGlob, {
    cwd: fileURLToPath(new URL("../../", import.meta.url)),
  });

  assert.notEqual(discovered.length, 0);
});

async function loadStrykerConfig(suiteName) {
  const previous = process.env.MUTATION_SUITE;
  process.env.MUTATION_SUITE = suiteName;
  try {
    // The query gives each suite its own module instance.
    return (await import(`../../config/stryker.config.mjs?suite=${suiteName}`)).default;
  } finally {
    if (previous === undefined) delete process.env.MUTATION_SUITE;
    else process.env.MUTATION_SUITE = previous;
  }
}

test("every mutation suite runs its own tests and must kill every mutant", async () => {
  for (const [name, { mutate, tests }] of Object.entries(mutationSuites)) {
    const config = await loadStrykerConfig(name);

    assert.deepEqual(config.mutate, mutate);
    assert.equal(config.testRunner, "command");
    assert.equal(
      config.commandRunner.command,
      `node --test --test-concurrency=4 ${tests.join(" ")}`
    );
    assert.equal(config.coverageAnalysis, "off");
    assert.equal(config.cleanTempDir, "always");
    assert.deepEqual(config.ignorePatterns, mutationIgnorePatterns);
    assert.equal(config.concurrency, 4);
    assert.deepEqual(config.reporters, ["clear-text", "progress"]);
    assert.deepEqual(config.thresholds, { high: 100, low: 100, break: 100 });

    assert.notEqual(tests.length, 0, `${name} needs tests`);
    for (const testFile of tests) {
      assert.equal(existsSync(repoUrl(testFile)), true, `${testFile} should exist`);
    }
  }
});

test("the Stryker config rejects an unknown suite", async () => {
  await assert.rejects(loadStrykerConfig("unknown"), /Set MUTATION_SUITE to one of/);
});

// These files mix behavioral tests with source-text checks. docs/TESTING.md keeps
// source-inspection tests out of Stryker runs, so they stay unlisted until they are split.
const sourceInspectionTests = [
  "tests/about/about-links.test.mjs",
  "tests/about/gerard-dray-links.test.mjs",
];

// Tests that import a mutated module but stay out of its suite, as "suite: test file".
// docs/TESTING.md keeps source-inspection tests out of Stryker runs.
const mutationTestExemptions = new Map([
  ["source-career: tests/about/about-links.test.mjs", "mixes in source-text checks"],
  ["source-career: tests/about/gerard-dray-links.test.mjs", "mixes in source-text checks"],
  ["source-core: tests/site/route-api.test.mjs", "covers the routes, and runs in that suite"],
  ["source-core: tests/tooling/vite-source-modules.test.mjs", "covers the test module loader"],
]);

test("every suite runs the tests that import the modules it mutates", () => {
  const root = fileURLToPath(new URL("../../", import.meta.url));
  const importedFiles = (testFile) => {
    const source = readRepoFile(testFile);
    return [
      ...source.matchAll(/\b(?:from\s+|import\(\s*)["'](\.{1,2}\/[^"']+)["']/g),
      // Modules loaded through Vite are named by their path from the repository root.
      ...source.matchAll(/["']\/(src\/[^"']+)["']/g),
    ].map(([, specifier]) =>
      specifier.startsWith("src/")
        ? specifier
        : relative(root, resolve(root, dirname(testFile), specifier))
    );
  };
  const testFiles = globSync(regularTestGlob, { cwd: root }).sort();
  const importers = (suite) =>
    testFiles.filter((testFile) =>
      importedFiles(testFile).some((fileName) => isMutatedBy(suite, fileName))
    );
  const missing = Object.entries(mutationSuites).flatMap(([name, suite]) =>
    importers(suite)
      .filter((testFile) => !suite.tests.includes(testFile))
      .map((testFile) => `${name}: ${testFile}`)
  );

  assert.deepEqual(
    missing,
    [...mutationTestExemptions.keys()],
    "add the test to its suite in config/mutation-suites.json, or remove a stale exemption"
  );
});

test("mutation suites are disjoint and cover the whole source tree", () => {
  for (const fileName of trackedSourceFiles()) {
    const owners = Object.keys(mutationSuites).filter((name) =>
      isMutatedBy(mutationSuites[name], fileName)
    );
    assert.equal(owners.length, 1, `${fileName} should be in one suite, found: ${owners}`);
  }
});

test("coverage configuration reports the complete source tree", () => {
  const configPath = new URL("../../.c8rc.json", import.meta.url);

  assert.equal(existsSync(configPath), true, ".c8rc.json should exist");

  const config = JSON.parse(readFileSync(configPath, "utf8"));
  assert.equal(config.all, true);
  assert.deepEqual(config.src, ["src"]);
  assert.deepEqual(config.include, ["src/**/*.js", "src/**/*.ts", "src/**/*.mjs"]);
  assert.deepEqual(config.exclude, ["src/**/*.d.ts"]);
  assert.deepEqual(config.extension, [".js", ".ts", ".mjs"]);
  assert.deepEqual(config.reporter, ["text", "html", "json"]);
  assert.equal(config["reports-dir"], "coverage/c8");
  assert.equal(config["check-coverage"], true);
  assert.equal(config.branches, 94);
  assert.equal(config.lines, 98);
  assert.equal(config.statements, 98);
  assert.equal(config.functions, 90);
});
