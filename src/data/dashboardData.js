// Reference values for the seeded 40-student demo. Live pages derive these
// counts from the shared AppContext state instead of reading static copies.
export const dashboardStats = [
  { id: "students", title: "Students Monitored", value: 40, type: "primary", icon: "Users" },
  { id: "priority", title: "Priority Cases", value: 3, type: "danger", icon: "AlertTriangle" },
  { id: "pending", title: "Pending Check-ins", value: 2, type: "warning", icon: "Clock" },
  { id: "active", title: "Active Interventions", value: 1, type: "success", icon: "HeartHandshake" },
];

export const riskDistribution = [
  { name: "GREEN · Stable", value: 30, color: "#16A34A" },
  { name: "YELLOW · Watch", value: 7, color: "#CA8A04" },
  { name: "RED · Check-In Needed", value: 3, color: "#DC2626" },
];

export const priorityStudents = [
  { id: "STU1025", name: "Meera Reddy", department: "Information Technology", year: "2nd Year", risk: "RED", driftScore: 80, signals: ["LMS activity drop", "Missed classes or labs", "Assignment or extension"], followUp: "Due soon" },
  { id: "STU1024", name: "Aarav Sharma", department: "Computer Science", year: "1st Year", risk: "RED", driftScore: 75, signals: ["Missed classes or labs", "Assignment or extension", "Advising or hardship signal"], followUp: "Overdue" },
  { id: "STU1026", name: "Rahul Verma", department: "Electronics", year: "3rd Year", risk: "RED", driftScore: 75, signals: ["Missed classes or labs", "Assignment or extension", "Advising or hardship signal"], followUp: "Pending" },
];

export const recentActivities = [
  { id: "a1", student: "Meera Reddy", action: "Three safe study signals met the 2-Signal Rule", time: "11 minutes ago", type: "signal" },
  { id: "a2", student: "Aarav Sharma", action: "48-hour check-in task is overdue", time: "28 minutes ago", type: "alert" },
  { id: "a3", student: "Meera Reddy", action: "Friendly check-in marked as sent (simulated)", time: "Today", type: "checkin" },
];
