export const SIGNAL_TYPES = {
  lms: {
    key: "lms",
    label: "LMS activity drop",
    shortLabel: "LMS drop",
    points: 25,
    condition: "Activity drops by 50% or more from this student's baseline",
    color: "#2563EB",
    icon: "BookOpen",
  },
  attendance: {
    key: "attendance",
    label: "Missed classes or labs",
    shortLabel: "Attendance",
    points: 30,
    condition: "2 or more missed classes/labs within 10 days",
    color: "#EA580C",
    icon: "CalendarX2",
  },
  assessment: {
    key: "assessment",
    label: "Assignment or extension",
    shortLabel: "Assessment",
    points: 25,
    condition: "Assignment missed or deadline extension requested",
    color: "#8B5CF6",
    icon: "FileClock",
  },
  advising: {
    key: "advising",
    label: "Advising or hardship signal",
    shortLabel: "Advising / campus",
    points: 20,
    condition: "Advisor meeting missed or fee/housing extension requested",
    color: "#0F766E",
    icon: "MessagesSquare",
  },
};

export const ACTION_LEVELS = {
  GREEN: { label: "GREEN · Normal", shortLabel: "GREEN", color: "#16A34A", background: "#DCFCE7" },
  YELLOW: { label: "YELLOW · Watch", shortLabel: "YELLOW", color: "#CA8A04", background: "#FEF9C3" },
  RED: { label: "RED · Check-In Needed", shortLabel: "RED", color: "#DC2626", background: "#FEE2E2" },
};

export const ROLLING_WINDOW_DAYS = 14;
