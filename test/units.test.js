import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateNetwork,
  calculatePower,
  calculateStorage,
  calculateVideo,
  storageBytesFor,
} from "../src/lib/units.js";

test("storage uses decimal bytes for TB", () => {
  const result = calculateStorage(4, "TB");
  assert.equal(result.exactBytes, 4_000_000_000_000);
  assert.match(result.binaryDisplay, /3\.64 TiB/);
});

test("storage uses binary bytes for TiB", () => {
  assert.equal(storageBytesFor(1, "TiB"), 1_099_511_627_776);
});

test("network converts Mbps to MB/s", () => {
  const result = calculateNetwork({
    bandwidthValue: 1000,
    bandwidthUnit: "Mbps",
    sizeValue: 1,
    sizeUnit: "TiB",
    efficiency: 85,
    scenario: "wired-lan",
  });

  assert.equal(result.theoreticalMBps, 125);
  assert.match(result.theoryLine, /125 MB\/s/);
});

test("power estimates annual cost", () => {
  const result = calculatePower({
    watt: 30,
    hoursPerDay: 24,
    daysPerYear: 365,
    price: 0.56,
  });

  assert.equal(result.annualKWh, 262.8);
  assert.equal(Number(result.annualCost.toFixed(2)), 147.17);
});

test("video solves file size from bitrate and duration", () => {
  const result = calculateVideo({
    mode: "size",
    bitrateValue: 8,
    bitrateUnit: "Mbps",
    durationValue: 1,
    durationUnit: "h",
    sizeValue: 0,
    sizeUnit: "GB",
    audioBitrateValue: 128,
    audioBitrateUnit: "Kbps",
    overheadPercent: 1,
  });

  // (8_000_000 + 128_000) * 1.01 * 3600 / 8
  const expectedBytes = (8_000_000 + 128_000) * 1.01 * 3600 / 8;
  assert.equal(Math.round(result.solvedSizeBytes), Math.round(expectedBytes));
  assert.equal(result.mode, "size");
});

test("video solves duration from size and bitrate", () => {
  const result = calculateVideo({
    mode: "duration",
    bitrateValue: 8,
    bitrateUnit: "Mbps",
    durationValue: 0,
    durationUnit: "h",
    sizeValue: 100,
    sizeUnit: "GB",
    audioBitrateValue: 128,
    audioBitrateUnit: "Kbps",
    overheadPercent: 1,
  });

  const totalBps = 8_000_000 + 128_000;
  const expectedSeconds = (100_000_000_000 * 8) / (totalBps * 1.01);
  assert.equal(Math.round(result.solvedDurationSeconds), Math.round(expectedSeconds));
  assert.ok(result.solvedDurationSeconds > 0);
});

test("video solves bitrate from size and duration", () => {
  const result = calculateVideo({
    mode: "bitrate",
    bitrateValue: 0,
    bitrateUnit: "Mbps",
    durationValue: 2,
    durationUnit: "h",
    sizeValue: 50,
    sizeUnit: "GB",
    audioBitrateValue: 192,
    audioBitrateUnit: "Kbps",
    overheadPercent: 1,
  });

  const expectedBps = (50_000_000_000 * 8) / (7200 * 1.01) - 192_000;
  assert.equal(Math.round(result.solvedBitrateBps), Math.round(expectedBps));
  assert.ok(result.solvedBitrateBps > 0);
});
