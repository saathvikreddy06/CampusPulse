
import { useEffect, useMemo, useState } from "react";
import { Box, Button, Chip, Typography } from "@mui/material";
import { Activity, CalendarDays } from "lucide-react";
import { useNavigate } from "react-router-dom";

import StatCard from "../components/dashboard/StatCard";
import RiskDistribution from "../components/dashboard/RiskDistribution";
import PriorityQueuePreview from "../components/dashboard/PriorityQueuePreview";
import ActivityFeed from "../components/dashboard/ActivityFeed";
import CheckInDialog from "../components/intervention/CheckInDialog";

import { useAppState } from "../context/useAppState";
import { calculateScore } from "../utils/scoring";

function greetingForHour(hour) {
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function Dashboard() {
  const { state } = useAppState();
  const navigate = useNavigate();

  const [checkIn, setCheckIn] = useState(null);
  const [greeting, setGreeting] = useState("Welcome back");

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setGreeting(greetingForHour(new Date().getHours()));
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  const summary = useMemo(() => {
    const scored = state.students.map((student) => ({
      student,
      result: calculateScore(student.signals),
    }));

    const red = scored.filter(
      ({ result }) => result.alertEligible
    ).length;

    const yellow = scored.filter(
      ({ result }) => result.actionLevel === "YELLOW"
    ).length;

    const green = scored.filter(
      ({ result }) => result.actionLevel === "GREEN"
    ).length;

    const pending = state.tasks.filter(
      (task) => !task.closedAt && !task.sentAt
    ).length;

    const active = state.tasks.filter(
      (task) =>
        !task.closedAt &&
        (task.sentAt || task.responseAt || task.followUpAt)
    ).length;

    return { red, yellow, green, pending, active };
  }, [state]);

  const stats = [
    {
      id: "students",
      title: "Students Monitored",
      value: state.students.length,
      change: "Demo cohort",
      description: "In this workspace",
      type: "primary",
      icon: "Users",
      to: "/priority",
    },
    {
      id: "priority",
      title: "Priority Cases",
      value: summary.red,
      change: "RED",
      description: "2-Signal Rule passed",
      type: "danger",
      icon: "AlertTriangle",
      to: "/priority?level=RED",
    },
    {
      id: "pending",
      title: "Pending Check-ins",
      value: summary.pending,
      change: "48-hour SLA",
      description: "Awaiting advisor action",
      type: "warning",
      icon: "Clock",
      to: "/priority?status=pending",
    },
    {
      id: "active",
      title: "Active Interventions",
      value: summary.active,
      change: "In progress",
      description: "Support and follow-up",
      type: "success",
      icon: "HeartHandshake",
      to: "/priority?status=active",
    },
  ];

  const chartData = [
    {
      name: "GREEN · Stable",
      value: summary.green,
      color: "#16A34A",
    },
    {
      name: "YELLOW · Watch",
      value: summary.yellow,
      color: "#CA8A04",
    },
    {
      name: "RED · Check-In Needed",
      value: summary.red,
      color: "#DC2626",
    },
  ];

  const dateLabel = state.demoDateLabel ?? "Demo workspace";

  return (
    <Box sx={{ width: "100%", minWidth: 0 }}>

      {/* Welcome banner */}
      <Box
        sx={{
          mb: 2.5,
          p: { xs: 2, sm: 2.75 },
          border: "1px solid #DBEAFE",
          borderRadius: 3.5,
          bgcolor: "#F0F7FF",
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: {
              xs: "flex-start",
              lg: "center",
            },
            justifyContent: "space-between",
            gap: 2,
            flexWrap: "wrap",
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography
              sx={{
                fontSize: 10.5,
                fontWeight: 800,
                letterSpacing: 1.2,
                color: "#2563EB",
                mb: 0.8,
              }}
            >
              STUDENT SUCCESS OVERVIEW
            </Typography>

            <Typography
              variant="h4"
              sx={{
                fontWeight: 800,
                fontSize: {
                  xs: 24,
                  sm: 28,
                  lg: 30,
                },
                lineHeight: 1.2,
                letterSpacing: "-0.6px",
                color: "#0F172A",
              }}
            >
              {greeting}, Advisor
            </Typography>

            <Typography
              sx={{
                color: "#64748B",
                mt: 1,
                fontSize: 13,
                maxWidth: 650,
                lineHeight: 1.6,
              }}
            >
              Here&apos;s an overview of student engagement and the
              interventions that need your attention.
            </Typography>
          </Box>

          {/* Date and simulator button */}
          <Box
            sx={{
              display: "flex",
              alignItems: {
                xs: "stretch",
                sm: "center",
              },
              gap: 1,
              flexWrap: "wrap",
              width: {
                xs: "100%",
                sm: "auto",
              },
            }}
          >
            <Chip
              icon={<CalendarDays size={15} />}
              label={dateLabel}
              variant="outlined"
              sx={{
                bgcolor: "rgba(255,255,255,.78)",
                borderColor: "#BFDBFE",
                color: "#334155",
                fontSize: 11,
                maxWidth: "100%",
              }}
            />

            <Button
              variant="contained"
              size="small"
              startIcon={<Activity size={16} />}
              onClick={() => navigate("/simulator")}
              sx={{
                whiteSpace: "nowrap",
                boxShadow: "none",
                textTransform: "none",
                fontWeight: 650,
                fontSize: 12,
                borderRadius: 2,
                px: 2,
                py: 1,
              }}
            >
              Explore simulator
            </Button>
          </Box>
        </Box>
      </Box>

      {/* Summary cards */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, minmax(0, 1fr))",
            lg: "repeat(4, minmax(0, 1fr))",
          },
          gap: 1.75,
          mb: 2.5,
        }}
      >
        {stats.map((stat) => (
          <StatCard
            key={stat.id}
            stat={stat}
            to={stat.to}
          />
        ))}
      </Box>

      {/* Student risk distribution */}
      <Box
        sx={{
          mb: 2.5,
          minWidth: 0,
        }}
      >
        <RiskDistribution data={chartData} />
      </Box>

      {/* Priority queue and recent activity */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            lg: "minmax(0, 1.65fr) minmax(320px, 1fr)",
          },
          gap: 2.25,
          alignItems: "start",
        }}
      >
        <PriorityQueuePreview
          students={state.students}
          tasks={state.tasks}
          onCheckIn={(student, task) =>
            setCheckIn({ student, task })
          }
        />

        <ActivityFeed
          activity={state.activity}
          students={state.students}
        />
      </Box>

      {/* Check-in dialog */}
      <CheckInDialog
        open={Boolean(checkIn)}
        student={checkIn?.student}
        task={checkIn?.task}
        onClose={() => setCheckIn(null)}
      />
    </Box>
  );
}

export default Dashboard;
