import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateNetwork,
  calculatePower,
  calculateStorage,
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
