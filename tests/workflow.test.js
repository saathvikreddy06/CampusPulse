import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { appReducer, createInitialState } from "../src/utils/workflowUtils.js";
import { calculateScore } from "../src/utils/scoring.js";

describe("shared demo workflow", () => {
  it("seeds 40 students with 3 RED, 7 YELLOW and 30 GREEN", () => {
    const state = createInitialState();
    const results = state.students.map((student) => calculateScore(student.signals));
    assert.equal(state.students.length, 40);
    assert.equal(results.filter((result) => result.alertEligible).length, 3);
    assert.equal(results.filter((result) => result.actionLevel === "YELLOW").length, 7);
    assert.equal(results.filter((result) => result.actionLevel === "GREEN").length, 30);
    assert.equal(state.tasks.length, 3);
    for (const task of state.tasks) assert.equal(new Date(task.deadlineAt) - new Date(task.createdAt), 48 * 60 * 60 * 1000);
  });

  it("adds a task only after the real score and distinct-signal rules pass", () => {
    let state = createInitialState();
    const studentId = "STU1034";
    state = appReducer(state, { type: "ADD_SIGNAL", studentId, signalType: "attendance", description: "Two labs missed in 10 days." });
    let student = state.students.find((entry) => entry.id === studentId);
    assert.equal(calculateScore(student.signals).score, 55);
    assert.equal(state.tasks.some((task) => task.studentId === studentId), false);
    state = appReducer(state, { type: "ADD_SIGNAL", studentId, signalType: "assessment", description: "Extension requested." });
    student = state.students.find((entry) => entry.id === studentId);
    assert.equal(calculateScore(student.signals).score, 80);
    assert.equal(state.tasks.filter((task) => task.studentId === studentId && !task.closedAt).length, 1);
  });

  it("requires consent and a response or completed intervention before case closure", () => {
    let state = createInitialState();
    state = appReducer(state, { type: "ADD_SIGNAL", studentId: "STU1034", signalType: "attendance", description: "Two labs missed." });
    state = appReducer(state, { type: "ADD_SIGNAL", studentId: "STU1034", signalType: "assessment", description: "Extension requested." });
    const task = state.tasks.find((entry) => entry.studentId === "STU1034");
    state = appReducer(state, { type: "SEND_CHECKIN", taskId: task.id });
    state = appReducer(state, { type: "STUDENT_RESPONSE", taskId: task.id, response: "deeper-support", label: "Needs deeper support" });
    const beforeReferral = state;
    state = appReducer(state, { type: "WARM_REFERRAL", taskId: task.id, consent: false });
    assert.equal(state, beforeReferral);
    state = appReducer(state, { type: "WARM_REFERRAL", taskId: task.id, consent: true });
    assert.equal(state.tasks.find((entry) => entry.id === task.id).status, "referral-initiated");
    state = appReducer(state, { type: "COMPLETE_FOLLOWUP", taskId: task.id, note: "Follow-up complete" });
    state = appReducer(state, { type: "STABILIZE_CASE", taskId: task.id });
    const closedTask = state.tasks.find((entry) => entry.id === task.id);
    const student = state.students.find((entry) => entry.id === "STU1034");
    assert.ok(closedTask.closedAt);
    assert.equal(calculateScore(student.signals).score, 0);
    assert.deepEqual(student.current, student.baseline);
  });

  it("does not close a no-response case without a completed intervention", () => {
    let state = createInitialState();
    state = appReducer(state, { type: "ADD_SIGNAL", studentId: "STU1034", signalType: "attendance", description: "Two labs missed." });
    state = appReducer(state, { type: "ADD_SIGNAL", studentId: "STU1034", signalType: "assessment", description: "Extension requested." });
    const task = state.tasks.find((entry) => entry.studentId === "STU1034");
    state = appReducer(state, { type: "SEND_CHECKIN", taskId: task.id });
    state = appReducer(state, { type: "STUDENT_RESPONSE", taskId: task.id, response: "no-response", label: "No response" });
    const beforeClose = state;
    state = appReducer(state, { type: "STABILIZE_CASE", taskId: task.id });
    assert.equal(state, beforeClose);
  });
});
