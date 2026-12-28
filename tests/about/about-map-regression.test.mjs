import assert from "node:assert/strict";
import test from "node:test";

import {
  getMapRetryDelayMs,
  getPlaceTypeLabel,
  parsePlacesDataset,
  shouldRetryMapInit,
  sortPlacesForUi,
} from "../../src/features/about/utils/aboutMap.js";

test("sortPlacesForUi keeps work first, then study, then travel", () => {
  const input = [
    { id: "t", type: "travel" },
    { id: "w", type: "work" },
    { id: "s", type: "study" },
  ];

  const sorted = sortPlacesForUi(input);
  assert.deepEqual(
    sorted.map((item) => item.id),
    ["w", "s", "t"]
  );
});

test("sortPlacesForUi does not mutate original input array", () => {
  const input = [
    { id: "a", type: "travel" },
    { id: "b", type: "work" },
  ];
  const originalOrder = input.map((item) => item.id);

  sortPlacesForUi(input);

  assert.deepEqual(
    input.map((item) => item.id),
    originalOrder
  );
});

test("sortPlacesForUi pushes unknown types to the end", () => {
  const input = [
    { id: "u", type: "unknown" },
    { id: "w", type: "work" },
    { id: "s", type: "study" },
  ];

  const sorted = sortPlacesForUi(input);
  assert.deepEqual(
    sorted.map((item) => item.id),
    ["w", "s", "u"]
  );
});

test("sortPlacesForUi keeps unknown types last when they already follow known types", () => {
  const input = [
    { id: "t", type: "travel" },
    { id: "u", type: "unknown" },
    { id: "w", type: "work" },
  ];

  const sorted = sortPlacesForUi(input);
  assert.deepEqual(
    sorted.map((item) => item.id),
    ["w", "t", "u"]
  );
});

test("parsePlacesDataset returns parsed places array for valid JSON", () => {
  const raw = JSON.stringify([{ id: "x", type: "work" }]);
  const parsed = parsePlacesDataset(raw);

  assert.equal(Array.isArray(parsed), true);
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].id, "x");
});

test("parsePlacesDataset returns [] for invalid payloads", () => {
  assert.deepEqual(parsePlacesDataset(""), []);
  assert.deepEqual(parsePlacesDataset("not-json"), []);
  assert.deepEqual(parsePlacesDataset('{"foo":1}'), []);
  assert.deepEqual(parsePlacesDataset("null"), []);
});

test("getPlaceTypeLabel returns consistent copy for known and unknown types", () => {
  assert.equal(getPlaceTypeLabel("work"), "Worked");
  assert.equal(getPlaceTypeLabel("study"), "Studied");
  assert.equal(getPlaceTypeLabel("travel"), "Traveled");
  assert.equal(getPlaceTypeLabel("unknown"), "");
});

test("shouldRetryMapInit allows first three attempts only", () => {
  assert.equal(shouldRetryMapInit(0), true);
  assert.equal(shouldRetryMapInit(1), true);
  assert.equal(shouldRetryMapInit(2), true);
  assert.equal(shouldRetryMapInit(3), false);
});

test("shouldRetryMapInit supports custom max retries", () => {
  assert.equal(shouldRetryMapInit(0, 1), true);
  assert.equal(shouldRetryMapInit(1, 1), false);
  assert.equal(shouldRetryMapInit(0, 0), false);
});

test("getMapRetryDelayMs grows linearly with attempts", () => {
  assert.equal(getMapRetryDelayMs(0), 0);
  assert.equal(getMapRetryDelayMs(1), 600);
  assert.equal(getMapRetryDelayMs(2), 1200);
  assert.equal(getMapRetryDelayMs(3), 1800);
});
