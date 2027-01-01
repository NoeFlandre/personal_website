// The Stryker setup shared by every mutation suite. `npm run test:mutation:<suite>` sets
// MUTATION_SUITE, which picks the files to mutate and the tests to run against each mutant.
import { readFileSync } from "node:fs";

const suites = JSON.parse(readFileSync(new URL("./mutation-suites.json", import.meta.url), "utf8"));
const suiteName = process.env.MUTATION_SUITE;

if (!Object.hasOwn(suites, suiteName ?? "")) {
  throw new Error(`Set MUTATION_SUITE to one of: ${Object.keys(suites).join(", ")}`);
}

const { mutate, tests } = suites[suiteName];

export default {
  mutate,
  testRunner: "command",
  commandRunner: { command: `node --test --test-concurrency=4 ${tests.join(" ")}` },
  coverageAnalysis: "off",
  cleanTempDir: "always",
  ignorePatterns: [
    ".astro/**",
    ".stryker-tmp/**",
    "coverage/**",
    "crap-report/**",
    "dist/**",
    "output/**",
    "public/assets/**",
    "public/generated/**",
    "reports/**",
  ],
  concurrency: 4,
  timeoutFactor: 5,
  reporters: ["clear-text", "progress"],
  thresholds: { high: 100, low: 100, break: 100 },
};
