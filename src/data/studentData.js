import { SIGNAL_TYPES } from "./signalConfig.js";

const names = [
  "Aarav Sharma", "Meera Reddy", "Rahul Verma", "Ananya Rao", "Kiran Kumar",
  "Ishita Nair", "Dev Patel", "Sana Iyer", "Rohan Das", "Nisha Menon",
  "Kabir Shah", "Diya Kapoor", "Arjun Bose", "Tara Joshi", "Vikram Sethi",
  "Leela Krishnan", "Aditya Jain", "Maya Kulkarni", "Neil Thomas", "Aisha Khan",
  "Siddharth Rao", "Priya Bhat", "Varun Mehta", "Zoya Ali", "Aniket Ghosh",
  "Riya Chawla", "Manav Pillai", "Sara Dutta", "Ishan Roy", "Kavya Shetty",
  "Nikhil Gupta", "Pooja Suresh", "Om Prakash", "Rhea Fernandes", "Yash Malhotra",
  "Anvi Desai", "Samar Banerjee", "Myra George", "Ritesh Yadav", "Ira Mukherjee",
];
const departments = ["Computer Science", "Information Technology", "Electronics", "Mechanical", "Business Analytics"];
const signalSets = [
  ["attendance", "assessment", "advising"],
  ["lms", "attendance", "assessment"],
  ["attendance", "assessment", "advising"],
  ["lms", "advising"],
  ["attendance", "assessment"],
  ["lms", "assessment"],
  ["attendance", "advising"],
  ["assessment", "advising"],
  ["attendance", "advising"],
  ["lms", "advising"],
  ["lms"],
  ["attendance"],
  ["assessment"],
  ["advising"],
  ["lms"],
  ["attendance"],
  ["assessment"],
  ["lms"],
  ["advising"],
  ["attendance"],
];

function signalDescription(type) {
  return {
    lms: "LMS activity fell by at least 50% against the student's own baseline.",
    attendance: "Two classes or labs were missed within a 10-day period.",
    assessment: "An assignment was missed or an extension was requested.",
    advising: "An advisor meeting was missed or a fee/housing extension was requested.",
  }[type];
}

export function createInitialStudents(now = Date.now()) {
  return names.map((name, index) => {
    const types = signalSets[index] || [];
    const signals = types.map((type, signalIndex) => ({
      id: `seed-${index}-${type}`,
      type,
      date: new Date(now - (2 + ((index + signalIndex * 2) % 9)) * 86400000).toISOString(),
      description: signalDescription(type),
      source: "Seeded demo signal",
      eventCount: type === "attendance" ? 2 : 1,
    }));
    const baselineLmsDays = [6, 4, 2][index % 3];
    const baselineAttendance = [5, 4, 3][index % 3];
    const baselineAssessments = [4, 3, 2][index % 3];
    const hasLms = types.includes("lms");
    const hasAttendance = types.includes("attendance");
    const hasAssessment = types.includes("assessment");
    const activity = [3, 2, 1, 0].map((weekOffset, pointIndex) => ({
      week: `Week ${4 - weekOffset}`,
      lms: Math.max(8, 92 - pointIndex * 8 - (hasLms ? 35 : index % 4 * 4)),
      attendance: Math.max(12, 96 - pointIndex * 4 - (hasAttendance ? 30 : index % 3 * 3)),
      assessments: Math.max(15, 86 - pointIndex * 5 - (hasAssessment ? 25 : index % 5 * 2)),
      baseline: 82,
    }));
    return {
      id: `STU${1024 + index}`,
      name,
      department: departments[index % departments.length],
      year: `${1 + (index % 4)}${["st", "nd", "rd", "th"][Math.min(3, index % 4)]} Year`,
      signals,
      baseline: {
        lmsDaysPerWeek: baselineLmsDays,
        attendancePerWeek: baselineAttendance,
        assessmentsPerMonth: baselineAssessments,
        establishedWeeks: 3,
      },
      current: {
        lmsDaysPerWeek: hasLms ? Math.max(0, baselineLmsDays - Math.max(2, Math.ceil(baselineLmsDays * 0.6))) : baselineLmsDays,
        attendancePerWeek: hasAttendance ? Math.max(0, baselineAttendance - 2) : baselineAttendance,
        assessmentsPerMonth: hasAssessment ? Math.max(0, baselineAssessments - 1) : baselineAssessments,
      },
      activity,
      lastActivityAt: new Date(now - (index % 4) * 3600000).toISOString(),
    };
  });
}

export function getSeedReasons(types = []) {
  return types.map((type) => ({
    type,
    points: SIGNAL_TYPES[type]?.points ?? 0,
    label: SIGNAL_TYPES[type]?.shortLabel ?? type,
  }));
}
