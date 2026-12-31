import assert from "node:assert/strict";
import test from "node:test";

import { daysBetween, defaultDueDate, formatMoney, hireTotal } from "../lib/hire.js";

const mixer = { dailyRateCents: 6500, startDate: "2026-03-02", dueDate: "2026-03-09" };

test("counts whole days between two dates", () => {
  assert.equal(daysBetween("2026-03-02", "2026-03-06"), 4);
  assert.equal(daysBetween("2026-03-06", "2026-03-02"), -4);
});

test("a hire is due back a week after it goes out", () => {
  assert.equal(defaultDueDate("2026-03-02"), "2026-03-09");
});

test("charges one day's rate for each day out, and at least one day", () => {
  assert.equal(hireTotal(mixer, "2026-03-06"), 26000);
  assert.equal(hireTotal(mixer, "2026-03-02"), 6500);
});

test("refuses a return dated before the hire started", () => {
  assert.throws(() => hireTotal(mixer, "2026-03-01"), /before the hire started/);
});

test("prints cents as dollars", () => {
  assert.equal(formatMoney(26000), "$260.00");
  assert.equal(formatMoney(1250), "$12.50");
});
