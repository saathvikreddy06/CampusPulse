import { useMemo, useState } from "react";
import { Box, Button, Typography } from "@mui/material";
import { ArrowUpRight, RefreshCw } from "lucide-react";
import { useNavigate } from "react-router-dom";
import StatCard from "../components/dashboard/StatCard";
import RiskDistribution from "../components/dashboard/RiskDistribution";
import PriorityQueuePreview from "../components/dashboard/PriorityQueuePreview";
import ActivityFeed from "../components/dashboard/ActivityFeed";
import CheckInDialog from "../components/intervention/CheckInDialog";
import { useAppState } from "../context/useAppState";
import { calculateScore } from "../utils/scoring";

function Dashboard() {
  const { state } = useAppState();
  const navigate = useNavigate();
  const [checkIn, setCheckIn] = useState(null);
  const summary = useMemo(() => {
    const scored = state.students.map((student) => ({ student, result: calculateScore(student.signals) }));
    const red = scored.filter(({ result }) => result.alertEligible).length;
    const yellow = scored.filter(({ result }) => result.actionLevel === "YELLOW").length;
    const green = scored.filter(({ result }) => result.actionLevel === "GREEN").length;
    const pending = state.tasks.filter((task) => !task.closedAt && !task.sentAt).length;
    const active = state.tasks.filter((task) => !task.closedAt && (task.sentAt || task.responseAt || task.followUpAt)).length;
    return { red, yellow, green, pending, active };
  }, [state]);
  const stats = [
    { id: "students", title: "Students Monitored", value: state.students.length, change: "Demo cohort", description: "40 students in this scenario", type: "primary", icon: "Users", to: "/priority" },
    { id: "priority", title: "Priority Cases", value: summary.red, change: "RED", description: "2-Signal Rule passed", type: "danger", icon: "AlertTriangle", to: "/priority?level=RED" },
    { id: "pending", title: "Pending Check-ins", value: summary.pending, change: "48-hour SLA", description: "Awaiting advisor action", type: "warning", icon: "Clock", to: "/priority?status=pending" },
    { id: "active", title: "Active Interventions", value: summary.active, change: "In progress", description: "Support and follow-up", type: "success", icon: "HeartHandshake", to: "/priority?status=active" },
  ];
  const chartData = [
    { name: "GREEN · Stable", value: summary.green, color: "#16A34A" },
    { name: "YELLOW · Watch", value: summary.yellow, color: "#CA8A04" },
    { name: "RED · Check-In Needed", value: summary.red, color: "#DC2626" },
  ];
  const dateLabel = state.demoDateLabel ?? "Demo workspace";
  return <Box sx={{ width: "100%" }}>
    <Box display="flex" justifyContent="space-between" alignItems={{ xs: "flex-start", sm: "center" }} gap={2} flexWrap="wrap" mb={2.5}>
      <Box><Typography variant="h4" fontWeight={750} fontSize={{ xs: 25, md: 30 }}>Advisor Dashboard</Typography>
        <Typography color="text.secondary" mt={0.5} fontSize={13}>Early signals, personal baselines and timely advisor check-ins.</Typography></Box>
      <Box display="flex" alignItems="center" gap={1.5}>
        <Typography fontSize={11} color="text.secondary">{dateLabel}</Typography>
        <Button size="small" startIcon={<RefreshCw size={14} />} onClick={() => navigate(0)}>Refresh</Button>
      </Box>
    </Box>
    <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(4, 1fr)" }, gap: 2, mb: 2.5 }}>
      {stats.map((stat) => <StatCard key={stat.id} stat={stat} to={stat.to} />)}
    </Box>
    <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", lg: "minmax(0, 1.35fr) minmax(320px, 0.9fr)" }, gap: 2.5, alignItems: "stretch" }}>
      <PriorityQueuePreview students={state.students} tasks={state.tasks} onCheckIn={(student, task) => setCheckIn({ student, task })} />
      <ActivityFeed activity={state.activity} students={state.students} />
    </Box>
    <Box mt={2.5}><RiskDistribution data={chartData} /></Box>
    <Box mt={1.2} display="flex" alignItems="center" gap={0.6}>
      <Typography fontSize={10.5} color="text.secondary">Action levels follow the methodology score thresholds. “Elevated” is not used as an action threshold.</Typography>
      <ArrowUpRight size={12} color="#94A3B8" />
    </Box>
    <CheckInDialog open={Boolean(checkIn)} student={checkIn?.student} task={checkIn?.task} onClose={() => setCheckIn(null)} />
  </Box>;
}

export default Dashboard;
