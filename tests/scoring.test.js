import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { calculateScore } from "../src/utils/scoring.js";

const now = Date.UTC(2026, 11, 10, 12);
const signal = (type, daysAgo, id = type) => ({ id, type, date: new Date(now - daysAgo * 86400000).toISOString() });

describe("CampusPulse scoring methodology", () => {
  it("counts each signal type once even when events repeat", () => {
    const result = calculateScore([signal("lms", 1, "lms-1"), signal("lms", 2, "lms-2")], now);
    assert.equal(result.score, 25);
    assert.equal(result.uniqueSignalCount, 1);
    assert.equal(result.alertEligible, false);
  });

  it("uses distinct signal types in the rolling 14-day window", () => {
    const result = calculateScore([signal("attendance", 1), signal("assessment", 3), signal("lms", 20)], now);
    assert.equal(result.score, 55);
    assert.equal(result.uniqueSignalCount, 2);
    assert.equal(result.actionLevel, "YELLOW");
    assert.equal(result.alertEligible, false);
  });

  it("creates RED eligibility only when score and distinct-type rule both pass", () => {
    const result = calculateScore([signal("attendance", 1), signal("assessment", 3), signal("advising", 5)], now);
    assert.equal(result.score, 75);
    assert.equal(result.uniqueSignalCount, 3);
    assert.equal(result.actionLevel, "RED");
    assert.equal(result.alertEligible, true);
  });

  it("keeps YELLOW as monitored-only below the RED threshold", () => {
    const result = calculateScore([signal("lms", 1), signal("advising", 2)], now);
    assert.equal(result.score, 45);
    assert.equal(result.actionLevel, "YELLOW");
    assert.equal(result.alertEligible, false);
  });
});
