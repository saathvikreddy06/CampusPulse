
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert, Box, Button, Card, Chip, FormControl,
  InputLabel, MenuItem, Select, Stack, Typography,
  LinearProgress
} from "@mui/material";
import {
  Activity, BookOpen, CalendarX2, FileClock,
  MessagesSquare, RotateCcw, ShieldCheck, Sparkles,
  Plus, UserRound, ArrowRight, CheckCircle2
} from "lucide-react";
import { useAppState } from "../context/useAppState";
import { SIGNAL_TYPES } from "../data/signalConfig";
import { calculateScore } from "../utils/scoring";
import RiskBadge from "../components/priority/RiskBadge";
import SLATimer from "../components/priority/SLATimer";

const eventIcons = {
  lms: BookOpen,
  attendance: CalendarX2,
  assessment: FileClock,
  advising: MessagesSquare
};

const defaultDemoStudent = "STU1034";

function EventSimulator() {
  const { state, dispatch, notify } = useAppState();
  const navigate = useNavigate();
  const [studentId, setStudentId] = useState(defaultDemoStudent);

  const student =
    state.students.find((entry) => entry.id === studentId) ??
    state.students[0];

  const result = useMemo(
    () => calculateScore(student?.signals),
    [student]
  );

  const task = state.tasks
    .filter((entry) => entry.studentId === student?.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];

  const simulate = (type) => {
    const config = SIGNAL_TYPES[type];
    const before = calculateScore(student.signals);

    const projected = calculateScore([
      ...student.signals,
      {
        id: `preview-${Date.now()}`,
        type,
        date: new Date().toISOString()
      }
    ]);

    dispatch({
      type: "ADD_SIGNAL",
      studentId: student.id,
      signalType: type,
      description: `${config.condition}.`
    });

    if (
      projected.alertEligible &&
      !before.alertEligible &&
      !state.tasks.some(
        (entry) => entry.studentId === student.id && !entry.closedAt
      )
    ) {
      notify(
        `RED alert created for ${student.name}. 48-hour check-in task is now active.`
      );
    } else if (projected.score === before.score) {
      notify(
        `Repeated ${config.shortLabel} event recorded. A signal type is counted only once for score and the 2-Signal Rule.`,
        "info"
      );
    } else {
      notify(
        `${config.shortLabel} signal added · Drift Score recalculated to ${projected.score}.`
      );
    }
  };

  const reset = () => {
    dispatch({ type: "RESET" });
    setStudentId(defaultDemoStudent);
    notify("Simulation restored to the original demo scenario.");
  };

  const activeTask = task && !task.closedAt ? task : null;

  const arithmetic =
    result.qualifyingSignals
      .map((signal) => `+${signal.points} ${signal.shortLabel}`)
      .join("  +  ") || "No qualifying signals";

  const events = [
    ["lms", "LMS activity dropped by 50% or more"],
    ["attendance", "Missed 2 or more classes/labs within 10 days"],
    ["assessment", "Assignment missed or extension requested"],
    ["advising", "Missed advisor meeting or hardship extension note"]
  ];

  const riskColor =
    result.actionLevel === "RED"
      ? "#DC2626"
      : result.actionLevel === "YELLOW"
        ? "#D97706"
        : "#16A34A";

  const rulePassed = result.uniqueSignalCount >= 2;

  const cardStyle = {
    p: { xs: 2, md: 2.5 },
    border: "1px solid #E2E8F0",
    borderRadius: 3,
    boxShadow: "0 2px 8px rgba(15,23,42,0.03)"
  };

  const headingStyle = {
    fontSize: 16,
    fontWeight: 750,
    color: "#0F172A"
  };

  const subtitleStyle = {
    fontSize: 12,
    color: "#64748B",
    mt: 0.5,
    lineHeight: 1.6
  };

  return (
    <Box>
      {/* Page header */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 2,
          mb: 3
        }}
      >
        <Box>
          <Typography
            sx={{
              fontSize: { xs: 24, md: 29 },
              fontWeight: 800,
              color: "#0F172A",
              letterSpacing: "-0.6px"
            }}
          >
            Live Event Simulator
          </Typography>

          <Typography sx={subtitleStyle}>
            Apply safe academic events to shared demo data and watch
            the workflow update.
          </Typography>
        </Box>

        <Button
          variant="outlined"
          color="inherit"
          startIcon={<RotateCcw size={16} />}
          onClick={reset}
          sx={{
            textTransform: "none",
            fontWeight: 650,
            borderColor: "#CBD5E1",
            borderRadius: 2,
            px: 2,
            py: 1
          }}
        >
          Reset Simulation
        </Button>
      </Box>

      {/* Demo sequence */}
      <Card
        sx={{
          ...cardStyle,
          bgcolor: "#EFF6FF",
          borderColor: "#BFDBFE",
          mb: 2.5
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Sparkles size={19} color="#2563EB" />

          <Typography
            sx={{ fontSize: 14, fontWeight: 750, color: "#1D4ED8" }}
          >
            Suggested demo sequence
          </Typography>
        </Box>

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 1.2,
            my: 1.5
          }}
        >
          {[
            ["LMS drop", "+25"],
            ["Missed labs", "+30"],
            ["Extension request", "+25"]
          ].map(([label, points], index) => (
            <Box
              key={label}
              sx={{ display: "flex", alignItems: "center", gap: 1.2 }}
            >
              {index > 0 && <ArrowRight size={16} color="#64748B" />}

              <Box
                sx={{
                  bgcolor: "#FFFFFF",
                  border: "1px solid #DBEAFE",
                  borderRadius: 2,
                  px: 1.5,
                  py: 0.8,
                  display: "flex",
                  alignItems: "center",
                  gap: 1
                }}
              >
                <Typography sx={{ fontSize: 12, fontWeight: 650 }}>
                  {label}
                </Typography>

                <Typography
                  sx={{ fontSize: 13, fontWeight: 800, color: "#2563EB" }}
                >
                  {points}
                </Typography>
              </Box>
            </Box>
          ))}

          <ArrowRight size={16} color="#64748B" />

          <Chip
            label="80 / 100 · RED"
            sx={{
              bgcolor: "#FEE2E2",
              color: "#B91C1C",
              fontWeight: 750
            }}
          />
        </Box>

        <Typography sx={{ fontSize: 11.5, color: "#475569" }}>
          The guide’s 35 → 80 example cannot be formed from the approved
          25/30/25/20 point increments, so the simulator uses the actual
          scoring rules.
        </Typography>
      </Card>

      {/* Main layout */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            lg: "minmax(0, 1.2fr) minmax(320px, 0.8fr)"
          },
          gap: 2.5,
          alignItems: "start"
        }}
      >
        {/* Left column */}
        <Stack spacing={2.5}>
          <Card sx={cardStyle}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                mb: 0.5
              }}
            >
              <UserRound size={19} color="#2563EB" />
              <Typography sx={headingStyle}>
                Select a demo student
              </Typography>
            </Box>

            <Typography sx={subtitleStyle}>
              Choose the seeded single-signal student to demonstrate
              the 2-Signal Rule.
            </Typography>

            <FormControl fullWidth size="small" sx={{ mt: 2 }}>
              <InputLabel id="demo-student-label">Student</InputLabel>

              <Select
                labelId="demo-student-label"
                label="Student"
                value={student?.id ?? ""}
                onChange={(event) => setStudentId(event.target.value)}
                sx={{ borderRadius: 2, fontSize: 13 }}
              >
                {state.students.map((entry) => (
                  <MenuItem key={entry.id} value={entry.id}>
                    {entry.name} · {entry.id}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {student && (
              <Box
                sx={{
                  mt: 2,
                  p: 2,
                  borderRadius: 2.5,
                  bgcolor: "#F8FAFC",
                  border: "1px solid #E2E8F0"
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: 1.5
                  }}
                >
                  <Box
                    sx={{ display: "flex", alignItems: "center", gap: 1.5 }}
                  >
                    <Box
                      sx={{
                        width: 44,
                        height: 44,
                        borderRadius: 2.5,
                        bgcolor: "#DBEAFE",
                        color: "#1D4ED8",
                        display: "grid",
                        placeItems: "center",
                        fontWeight: 800,
                        fontSize: 16
                      }}
                    >
                      {student.name
                        .split(" ")
                        .slice(0, 2)
                        .map((part) => part[0])
                        .join("")}
                    </Box>

                    <Box>
                      <Typography sx={{ fontSize: 15, fontWeight: 750 }}>
                        {student.name}
                      </Typography>

                      <Typography sx={{ fontSize: 11, color: "#64748B" }}>
                        {student.id} · {student.department} · {student.year}
                      </Typography>
                    </Box>
                  </Box>

                  <RiskBadge result={result} compact />
                </Box>

                <Box sx={{ mt: 2 }}>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "baseline",
                      mb: 0.8
                    }}
                  >
                    <Typography
                      sx={{ fontSize: 12, fontWeight: 650, color: "#64748B" }}
                    >
                      Current Drift Score
                    </Typography>

                    <Typography
                      sx={{ fontSize: 27, fontWeight: 850, color: riskColor }}
                    >
                      {result.score}
                      <Typography
                        component="span"
                        sx={{ fontSize: 12, color: "#94A3B8", ml: 0.5 }}
                      >
                        / 100
                      </Typography>
                    </Typography>
                  </Box>

                  <LinearProgress
                    variant="determinate"
                    value={result.score}
                    sx={{
                      height: 8,
                      borderRadius: 10,
                      bgcolor: "#E2E8F0",
                      "& .MuiLinearProgress-bar": {
                        bgcolor: riskColor,
                        borderRadius: 10
                      }
                    }}
                  />
                </Box>
              </Box>
            )}

            <Typography
              sx={{
                fontSize: 12,
                fontWeight: 700,
                color: "#475569",
                mt: 2,
                mb: 1
              }}
            >
              Current unique signals
            </Typography>

            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.8 }}>
              {result.qualifyingSignals.length ? (
                result.qualifyingSignals.map((signal) => (
                  <Chip
                    key={signal.key}
                    size="small"
                    label={`${signal.shortLabel} +${signal.points}`}
                    sx={{
                      bgcolor: "#EFF6FF",
                      color: "#1D4ED8",
                      fontWeight: 650,
                      fontSize: 11
                    }}
                  />
                ))
              ) : (
                <Typography sx={{ fontSize: 12, color: "#64748B" }}>
                  None in 14 days
                </Typography>
              )}
            </Box>
          </Card>

          {/* Signal controls */}
          <Card sx={cardStyle}>
            <Typography sx={headingStyle}>
              Add a safe study signal
            </Typography>

            <Typography sx={{ ...subtitleStyle, mb: 2 }}>
              Each type contributes once per rolling window. Repeated
              events remain in history without adding duplicate points.
            </Typography>

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "repeat(2, minmax(0, 1fr))"
                },
                gap: 1.5
              }}
            >
              {events.map(([type, title]) => {
                const signal = SIGNAL_TYPES[type];
                const Icon = eventIcons[type];

                const alreadyActive = result.qualifyingSignals.some(
                  (entry) => entry.key === type
                );

                return (
                  <Box
                    key={type}
                    sx={{
                      p: 1.7,
                      border: "1px solid #E2E8F0",
                      borderTop: `3px solid ${signal.color}`,
                      borderRadius: 2.5,
                      bgcolor: "#FFFFFF",
                      display: "flex",
                      flexDirection: "column",
                      gap: 1.3,
                      transition: "box-shadow 0.2s",
                      "&:hover": {
                        boxShadow: "0 4px 14px rgba(15,23,42,0.07)"
                      }
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center"
                      }}
                    >
                      <Box
                        sx={{
                          width: 40,
                          height: 40,
                          borderRadius: 2,
                          display: "grid",
                          placeItems: "center",
                          bgcolor: `${signal.color}14`,
                          color: signal.color
                        }}
                      >
                        <Icon size={20} />
                      </Box>

                      <Typography
                        sx={{
                          fontSize: 20,
                          fontWeight: 800,
                          color: signal.color
                        }}
                      >
                        +{signal.points}
                      </Typography>
                    </Box>

                    <Typography
                      sx={{
                        fontSize: 13,
                        fontWeight: 700,
                        lineHeight: 1.5,
                        minHeight: 40
                      }}
                    >
                      {title}
                    </Typography>

                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 0.6,
                        color: alreadyActive ? "#15803D" : "#64748B"
                      }}
                    >
                      {alreadyActive && <CheckCircle2 size={14} />}

                      <Typography sx={{ fontSize: 11, fontWeight: 600 }}>
                        {alreadyActive
                          ? "Already counted"
                          : "New signal type"}
                      </Typography>
                    </Box>

                    <Button
                      fullWidth
                      size="small"
                      variant="outlined"
                      startIcon={<Plus size={15} />}
                      onClick={() => simulate(type)}
                      aria-label={`Simulate ${title}`}
                      sx={{
                        mt: "auto",
                        borderRadius: 2,
                        textTransform: "none",
                        fontWeight: 650,
                        borderColor: `${signal.color}55`,
                        color: signal.color,
                        "&:hover": {
                          bgcolor: `${signal.color}0D`,
                          borderColor: signal.color
                        }
                      }}
                    >
                      Add event
                    </Button>
                  </Box>
                );
              })}
            </Box>
          </Card>
        </Stack>

        {/* Right column */}
        <Stack spacing={2.5}>
          <Card sx={cardStyle}>
            <Box
              sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}
            >
              <Activity size={19} color="#2563EB" />

              <Typography sx={headingStyle}>
                Scoring and rule check
              </Typography>
            </Box>

            <Box
              sx={{
                p: 2,
                borderRadius: 2.5,
                bgcolor: "#F8FAFC",
                border: "1px solid #E2E8F0"
              }}
            >
              <Typography
                sx={{
                  fontSize: 10,
                  fontWeight: 750,
                  letterSpacing: 0.8,
                  color: "#64748B"
                }}
              >
                SCORE ARITHMETIC
              </Typography>

              <Typography
                sx={{ fontSize: 13, fontWeight: 700, mt: 1, lineHeight: 1.7 }}
              >
                {arithmetic}
              </Typography>

              <Box
                sx={{
                  borderTop: "1px solid #E2E8F0",
                  mt: 1.5,
                  pt: 1.5,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center"
                }}
              >
                <Typography sx={{ fontSize: 12, color: "#64748B" }}>
                  Total drift score
                </Typography>

                <Typography
                  sx={{ fontSize: 25, fontWeight: 850, color: riskColor }}
                >
                  {result.score}
                  <Typography
                    component="span"
                    sx={{ fontSize: 12, color: "#94A3B8" }}
                  >
                    /100
                  </Typography>
                </Typography>
              </Box>
            </Box>

            <Stack spacing={1.5} sx={{ my: 2 }}>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 1
                }}
              >
                <Typography sx={{ fontSize: 12, color: "#64748B" }}>
                  Unique types in 14-day window
                </Typography>

                <Typography sx={{ fontSize: 12, fontWeight: 750 }}>
                  {result.uniqueSignalCount} / 2 minimum
                </Typography>
              </Box>

              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 1
                }}
              >
                <Typography sx={{ fontSize: 12, color: "#64748B" }}>
                  Action score threshold
                </Typography>

                <Typography
                  sx={{ fontSize: 12, fontWeight: 750, color: riskColor }}
                >
                  {result.actionLevel} ·{" "}
                  {result.score >= 65
                    ? "65+"
                    : result.score >= 40
                      ? "40–64"
                      : "0–39"}
                </Typography>
              </Box>
            </Stack>

            <Box
              sx={{
                p: 1.5,
                borderRadius: 2,
                bgcolor: rulePassed ? "#F0FDF4" : "#FFFBEB",
                border: `1px solid ${rulePassed ? "#BBF7D0" : "#FDE68A"}`,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 1
              }}
            >
              <Typography sx={{ fontSize: 12, fontWeight: 750 }}>
                2-Signal Rule
              </Typography>

              <Typography
                sx={{
                  fontSize: 11.5,
                  fontWeight: 750,
                  color: rulePassed ? "#15803D" : "#B45309"
                }}
              >
                {rulePassed ? "Passed" : "Waiting for a different type"}
              </Typography>
            </Box>

            <Alert
              severity={
                result.alertEligible
                  ? "error"
                  : result.actionLevel === "YELLOW"
                    ? "warning"
                    : "success"
              }
              sx={{
                mt: 2,
                borderRadius: 2,
                "& .MuiAlert-message": {
                  fontSize: 12,
                  lineHeight: 1.6
                }
              }}
            >
              {result.explanation}
            </Alert>
          </Card>

          {/* Workflow feedback */}
          <Card sx={cardStyle}>
            <Box
              sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.5 }}
            >
              <ShieldCheck size={19} color="#0F766E" />

              <Typography sx={headingStyle}>
                Workflow feedback
              </Typography>
            </Box>

            {result.alertEligible ? (
              activeTask ? (
                <Box>
                  <Alert
                    severity="success"
                    sx={{
                      mb: 1.5,
                      borderRadius: 2,
                      "& .MuiAlert-message": { fontSize: 12 }
                    }}
                  >
                    RED priority task created with a 48-hour SLA.
                  </Alert>

                  <Box
                    sx={{
                      p: 1.7,
                      bgcolor: "#F8FAFC",
                      borderRadius: 2,
                      border: "1px solid #E2E8F0"
                    }}
                  >
                    <Typography sx={{ fontSize: 13, fontWeight: 750 }}>
                      {student.name}
                    </Typography>

                    <Typography
                      sx={{ fontSize: 12, color: "#64748B", mt: 0.4 }}
                    >
                      Drift Score: {result.score}
                    </Typography>

                    <Box sx={{ mt: 1 }}>
                      <SLATimer task={activeTask} />
                    </Box>
                  </Box>

                  <Typography sx={{ ...subtitleStyle, mt: 1.5 }}>
                    Recommended action: send a friendly check-in, then
                    record the student's response and next step.
                  </Typography>

                  <Box
                    sx={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: 1,
                      mt: 2
                    }}
                  >
                    <Button
                      size="small"
                      variant="contained"
                      onClick={() => navigate(`/students/${student.id}`)}
                      sx={{ textTransform: "none", borderRadius: 2 }}
                    >
                      Open workflow
                    </Button>

                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => navigate("/priority?level=RED")}
                      sx={{ textTransform: "none", borderRadius: 2 }}
                    >
                      Priority queue
                    </Button>
                  </Box>
                </Box>
              ) : (
                <Typography sx={subtitleStyle}>
                  RED criteria are met. A new task will be created if
                  there is no active case.
                </Typography>
              )
            ) : (
              <Box
                sx={{
                  p: 2,
                  borderRadius: 2,
                  bgcolor:
                    result.actionLevel === "YELLOW" ? "#FFFBEB" : "#F0FDF4",
                  border: `1px solid ${
                    result.actionLevel === "YELLOW" ? "#FDE68A" : "#BBF7D0"
                  }`
                }}
              >
                <Typography
                  sx={{ fontSize: 13, fontWeight: 750, color: riskColor }}
                >
                  {result.actionLevel === "YELLOW"
                    ? "Monitoring active"
                    : "No intervention required"}
                </Typography>

                <Typography sx={subtitleStyle}>
                  {result.actionLevel === "YELLOW"
                    ? "Automatic monitoring only. No advisor alert yet."
                    : "No priority task is needed at this score."}
                </Typography>
              </Box>
            )}
          </Card>

          {/* Privacy information */}
          <Box
            sx={{
              display: "flex",
              alignItems: "flex-start",
              gap: 1.3,
              p: 2,
              bgcolor: "#F0FDFA",
              border: "1px solid #CCFBF1",
              borderRadius: 2.5
            }}
          >
            <Box sx={{ color: "#0F766E", flexShrink: 0 }}>
              <ShieldCheck size={21} />
            </Box>

            <Box>
              <Typography
                sx={{ fontSize: 12, fontWeight: 750, color: "#0F766E" }}
              >
                Privacy-protected simulation
              </Typography>

              <Typography
                sx={{ fontSize: 11.5, color: "#475569", mt: 0.5, lineHeight: 1.6 }}
              >
                Academic advisors see study-related signals only.
                Clinical and counselling records are locked from this
                workspace.
              </Typography>
            </Box>
          </Box>
        </Stack>
      </Box>

      {/* Footer */}
      <Box
        sx={{
          mt: 2.5,
          pt: 2,
          borderTop: "1px solid #E2E8F0",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 1.5
        }}
      >
        <Typography sx={{ fontSize: 11.5, color: "#64748B" }}>
          Every change updates the Priority Queue, Student Timeline,
          dashboard, activity feed and local demo storage.
        </Typography>

        <Button
          size="small"
          endIcon={<ArrowRight size={15} />}
          onClick={() => navigate(`/students/${student?.id}`)}
          sx={{ textTransform: "none", fontWeight: 650 }}
        >
          View student timeline
        </Button>
      </Box>
    </Box>
  );
}

export default EventSimulator;
