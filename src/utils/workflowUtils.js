import { createInitialStudents } from "../data/studentData.js";
import { calculateScore } from "./scoring.js";

export function createInitialState(now = Date.now()) {
  const students = createInitialStudents(now);
  const priorityStudents = students.filter((student) => calculateScore(student.signals, now).alertEligible);
  const tasks = priorityStudents.map((student, index) => {
    const createdAt = new Date(now - [52, 42, 10][index] * 3600000).toISOString();
    return {
      id: `task-${student.id}`,
      studentId: student.id,
      createdAt,
      deadlineAt: new Date(new Date(createdAt).getTime() + 48 * 3600000).toISOString(),
      status: index === 1 ? "check-in-sent" : "pending",
      sentAt: index === 1 ? new Date(new Date(createdAt).getTime() + 45 * 60000).toISOString() : null,
      response: null,
      followUp: null,
      closedAt: null,
      history: [{ at: createdAt, label: "48-hour check-in task created" }, ...(index === 1 ? [{ at: new Date(new Date(createdAt).getTime() + 45 * 60000).toISOString(), label: "Friendly check-in marked as sent (simulated)" }] : [])],
    };
  });
  return {
    demoDateLabel: new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date(now)),
    students,
    tasks,
    activity: [
      { id: "a1", studentId: "STU1025", type: "signal", message: "Three qualifying study signals met the 2-Signal Rule", at: new Date(now - 11 * 60000).toISOString() },
      { id: "a2", studentId: "STU1024", type: "due", message: "Check-in task is overdue for senior follow-up", at: new Date(now - 28 * 60000).toISOString() },
      { id: "a3", studentId: "STU1026", type: "checkin", message: "Friendly check-in completed", at: new Date(now - 72 * 60000).toISOString() },
      { id: "a4", studentId: "STU1027", type: "support", message: "Peer tutoring follow-up recorded", at: new Date(now - 140 * 60000).toISOString() },
    ],
  };
}

function pushActivity(activity, studentId, type, message, now = Date.now()) {
  return [{ id: `a-${now}-${Math.random().toString(36).slice(2, 7)}`, studentId, type, message, at: new Date(now).toISOString() }, ...activity].slice(0, 30);
}

export function appReducer(state, action) {
  const now = Date.now();
  if (action.type === "RESET") return createInitialState(now);

  if (action.type === "ADD_SIGNAL") {
    const student = state.students.find((entry) => entry.id === action.studentId);
    if (!student) return state;
    const signal = {
      id: `event-${now}-${Math.random().toString(36).slice(2, 8)}`,
      type: action.signalType,
      date: new Date(now).toISOString(),
      description: action.description,
      source: "Advisor simulation",
      eventCount: action.signalType === "attendance" ? 2 : 1,
    };
    const current = { ...student.current };
    const activityField = { lms: "lms", attendance: "attendance", assessment: "assessments" }[action.signalType];
    const currentField = { lms: "lmsDaysPerWeek", attendance: "attendancePerWeek", assessment: "assessmentsPerMonth" }[action.signalType];
    if (currentField) {
      const baseline = student.baseline[currentField];
      const drop = action.signalType === "lms" ? Math.max(2, Math.ceil(baseline * 0.6)) : action.signalType === "attendance" ? 2 : 1;
      current[currentField] = Math.min(current[currentField], Math.max(0, baseline - drop));
    }
    const chartActivity = student.activity.map((point, index) => {
      if (index !== student.activity.length - 1 || !activityField) return point;
      return { ...point, [activityField]: Math.max(0, point[activityField] - (action.signalType === "lms" ? 35 : action.signalType === "attendance" ? 30 : 25)) };
    });
    const updatedStudent = { ...student, current, activity: chartActivity, signals: [...student.signals, signal], lastActivityAt: signal.date };
    const before = calculateScore(student.signals, now - 1).alertEligible;
    const after = calculateScore(updatedStudent.signals, now);
    const activeTask = state.tasks.find((task) => task.studentId === student.id && !task.closedAt);
    let tasks = state.tasks;
    let activity = pushActivity(state.activity, student.id, "signal", `${signal.description} Drift Score recalculated to ${after.score}.`, now);
    if (after.alertEligible && !before && !activeTask) {
      const createdAt = new Date(now).toISOString();
      const task = {
        id: `task-${student.id}-${now}`,
        studentId: student.id,
        createdAt,
        deadlineAt: new Date(now + 48 * 3600000).toISOString(),
        status: "pending",
        response: null,
        followUp: null,
        closedAt: null,
        history: [{ at: createdAt, label: "48-hour check-in task created" }],
      };
      tasks = [task, ...tasks];
      activity = pushActivity(activity, student.id, "alert", `RED check-in task created · ${after.score} Drift Score · 48-hour SLA`, now);
    }
    return { ...state, students: state.students.map((entry) => entry.id === student.id ? updatedStudent : entry), tasks, activity };
  }

  if (action.type === "SEND_CHECKIN") {
    const task = state.tasks.find((entry) => entry.id === action.taskId);
    if (!task || task.closedAt) return state;
    const sentAt = new Date(now).toISOString();
    const updated = { ...task, status: "check-in-sent", sentAt, history: [...task.history, { at: sentAt, label: "Simulated friendly check-in sent" }] };
    return { ...state, tasks: state.tasks.map((entry) => entry.id === task.id ? updated : entry), activity: pushActivity(state.activity, task.studentId, "checkin", "Friendly check-in marked as sent (simulated).", now) };
  }

  if (action.type === "STUDENT_RESPONSE") {
    const task = state.tasks.find((entry) => entry.id === action.taskId);
    if (!task || task.closedAt) return state;
    const responseAt = new Date(now).toISOString();
    const status = action.response === "small-stress" ? "support-offered" : action.response === "deeper-support" ? "consent-pending" : "no-response";
    const updated = { ...task, status, response: action.response, responseAt: action.response === "no-response" ? null : responseAt, noResponseAt: action.response === "no-response" ? responseAt : task.noResponseAt, history: [...task.history, { at: responseAt, label: `Demo response status: ${action.label}` }] };
    return { ...state, tasks: state.tasks.map((entry) => entry.id === task.id ? updated : entry), activity: pushActivity(state.activity, task.studentId, action.response === "no-response" ? "due" : "support", `Demo response recorded: ${action.label}.`, now) };
  }

  if (action.type === "WARM_REFERRAL") {
    const task = state.tasks.find((entry) => entry.id === action.taskId);
    if (!task || task.closedAt || !action.consent) return state;
    const at = new Date(now).toISOString();
    const updated = { ...task, status: "referral-initiated", referralConsentAt: at, referralAt: at, history: [...task.history, { at, label: "Consent recorded; simulated warm referral initiated" }] };
    return { ...state, tasks: state.tasks.map((entry) => entry.id === task.id ? updated : entry), activity: pushActivity(state.activity, task.studentId, "referral", "Consent-based warm referral recorded (simulated).", now) };
  }

  if (action.type === "COMPLETE_FOLLOWUP") {
    const task = state.tasks.find((entry) => entry.id === action.taskId);
    if (!task || task.closedAt) return state;
    const at = new Date(now).toISOString();
    const updated = { ...task, status: "follow-up-completed", followUp: action.note || "Advisor follow-up completed", followUpAt: at, history: [...task.history, { at, label: "Advisor follow-up completed" }] };
    return { ...state, tasks: state.tasks.map((entry) => entry.id === task.id ? updated : entry), activity: pushActivity(state.activity, task.studentId, "support", "Advisor follow-up marked complete; stabilization monitoring can begin.", now) };
  }

  if (action.type === "STABILIZE_CASE") {
    const task = state.tasks.find((entry) => entry.id === action.taskId);
    if (!task || task.closedAt || (!task.followUpAt && (!task.responseAt || task.response === "no-response"))) return state;
    const at = new Date(now).toISOString();
    const updated = { ...task, status: "closed", stabilizationStartedAt: new Date(now - 14 * 86400000).toISOString(), stabilizationCompletedAt: at, closedAt: at, history: [...task.history, { at, label: "Two-week stabilization simulated; case closed" }] };
    const students = state.students.map((student) => {
      if (student.id !== task.studentId) return student;
      const agedOutAt = new Date(now - 14 * 86400000 - 1000).toISOString();
      const signals = student.signals.map((signal) => ({ ...signal, scoringDate: signal.scoringDate ?? agedOutAt, stabilizedAt: at }));
      const activity = student.activity.map((point, index) => index === student.activity.length - 1 ? { ...point, lms: 90, attendance: 90, assessments: 90 } : point);
      return { ...student, signals, current: { ...student.baseline }, activity, lastActivityAt: at };
    });
    return { ...state, students, tasks: state.tasks.map((entry) => entry.id === task.id ? updated : entry), activity: pushActivity(state.activity, task.studentId, "closed", "Engagement stabilized over two weeks; case closed and prior signals aged out.", now) };
  }
  return state;
}
