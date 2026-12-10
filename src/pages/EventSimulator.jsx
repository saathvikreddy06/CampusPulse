import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Alert, Box, Button, Card, Chip, FormControl, InputLabel, MenuItem, Select, Stack, Typography } from "@mui/material";
import { Activity, BookOpen, CalendarX2, FileClock, MessagesSquare, RotateCcw, ShieldCheck, Sparkles } from "lucide-react";
import { useAppState } from "../context/useAppState";
import { SIGNAL_TYPES } from "../data/signalConfig";
import { calculateScore } from "../utils/scoring";
import RiskBadge from "../components/priority/RiskBadge";
import SLATimer from "../components/priority/SLATimer";

const eventIcons = { lms: BookOpen, attendance: CalendarX2, assessment: FileClock, advising: MessagesSquare };
const defaultDemoStudent = "STU1034";

function EventSimulator() {
  const { state, dispatch, notify } = useAppState();
  const navigate = useNavigate();
  const [studentId, setStudentId] = useState(defaultDemoStudent);
  const student = state.students.find((entry) => entry.id === studentId) ?? state.students[0];
  const result = useMemo(() => calculateScore(student?.signals), [student]);
  const task = state.tasks.filter((entry) => entry.studentId === student?.id).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];
  const simulate = (type) => {
    const config = SIGNAL_TYPES[type];
    const before = calculateScore(student.signals);
    const projected = calculateScore([...student.signals, { id: `preview-${Date.now()}`, type, date: new Date().toISOString() }]);
    dispatch({ type: "ADD_SIGNAL", studentId: student.id, signalType: type, description: `${config.condition}.` });
    if (projected.alertEligible && !before.alertEligible && !state.tasks.some((entry) => entry.studentId === student.id && !entry.closedAt)) notify(`RED alert created for ${student.name}. 48-hour check-in task is now active.`);
    else if (projected.score === before.score) notify(`Repeated ${config.shortLabel} event recorded. A signal type is counted only once for score and the 2-Signal Rule.`, "info");
    else notify(`${config.shortLabel} signal added · Drift Score recalculated to ${projected.score}.`);
  };
  const reset = () => { dispatch({ type: "RESET" }); setStudentId(defaultDemoStudent); notify("Simulation restored to the original demo scenario."); };
  const activeTask = task && !task.closedAt ? task : null;
  const arithmetic = result.qualifyingSignals.map((signal) => `+${signal.points} ${signal.shortLabel}`).join("  +  ") || "No qualifying signals";
  const events = [
    ["lms", "LMS activity dropped by 50% or more"],
    ["attendance", "Missed 2 or more classes/labs within 10 days"],
    ["assessment", "Assignment missed or extension requested"],
    ["advising", "Missed advisor meeting or hardship extension note"],
  ];
  return <Box>
    <Box display="flex" justifyContent="space-between" alignItems={{ xs: "flex-start", sm: "center" }} flexWrap="wrap" gap={1.4} mb={2.2}>
      <Box><Typography variant="h4" fontWeight={750} fontSize={{ xs: 24, md: 29 }}>Live Event Simulator</Typography><Typography color="text.secondary" fontSize={12} mt={0.45}>Apply safe academic events to shared demo data and watch the workflow update.</Typography></Box>
      <Button variant="outlined" color="inherit" startIcon={<RotateCcw size={15} />} onClick={reset}>Reset Simulation</Button>
    </Box>
    <Alert severity="info" icon={<Sparkles size={17} />} sx={{ mb: 2, "& .MuiAlert-message": { fontSize: 11.5 } }}>
      Valid sequence: LMS drop +25 → missed labs +30 → extension request +25 = 80. The guide’s 35 → 80 example cannot be formed from the approved 25/30/25/20 point increments, so the simulator uses the real scoring rules.
    </Alert>
    <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", xl: "minmax(0, 1.2fr) minmax(340px, 0.8fr)" }, gap: 2 }}>
      <Stack spacing={2}>
        <Card sx={{ p: 2.2 }}>
          <Box display="flex" justifyContent="space-between" alignItems={{ xs: "flex-start", sm: "center" }} gap={1.3} flexWrap="wrap">
            <Box><Typography fontWeight={750} fontSize={15}>Select a demo student</Typography><Typography fontSize={10.5} color="text.secondary" mt={0.3}>Choose the seeded single-signal student to demonstrate the 2-Signal Rule.</Typography></Box>
            <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 290 } }}><InputLabel>Student</InputLabel><Select label="Student" value={student?.id ?? ""} onChange={(event) => setStudentId(event.target.value)}>{state.students.map((entry) => <MenuItem key={entry.id} value={entry.id}>{entry.name} · {entry.id}</MenuItem>)}</Select></FormControl>
          </Box>
          {student && <Box mt={2} display="flex" justifyContent="space-between" alignItems="center" gap={2} flexWrap="wrap" sx={{ p: 1.5, borderRadius: 2, bgcolor: "#F8FAFC" }}>
            <Box><Typography fontWeight={750} fontSize={14}>{student.name}</Typography><Typography color="text.secondary" fontSize={10.5}>{student.id} · {student.department} · {student.year}</Typography></Box>
            <Box display="flex" alignItems="center" gap={1.5}><Box textAlign="right"><Typography fontSize={27} fontWeight={850} lineHeight={1}>{result.score}</Typography><Typography fontSize={9} color="text.secondary">DRIFT / 100</Typography></Box><RiskBadge result={result} compact /></Box>
          </Box>}
          <Box display="flex" alignItems="center" flexWrap="wrap" gap={0.6} mt={1.4}>
            <Typography fontSize={10.5} fontWeight={700} color="text.secondary">Current unique signals:</Typography>
            {result.qualifyingSignals.length ? result.qualifyingSignals.map((signal) => <Chip key={signal.key} size="small" label={`${signal.shortLabel} +${signal.points}`} sx={{ height: 21, fontSize: 9.5 }} />) : <Typography fontSize={10.5} color="text.secondary">None in 14 days</Typography>}
          </Box>
        </Card>
        <Card sx={{ p: 2.2 }}>
          <Typography fontWeight={750} fontSize={15}>Add a safe study signal</Typography><Typography fontSize={10.5} color="text.secondary" mt={0.35} mb={1.5}>Each type contributes once per rolling window. Repeated events remain in history without adding duplicate points.</Typography>
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2,1fr)" }, gap: 1.1 }}>
            {events.map(([type, title]) => {
              const signal = SIGNAL_TYPES[type]; const Icon = eventIcons[type]; const alreadyActive = result.qualifyingSignals.some((entry) => entry.key === type);
              return <Box key={type} display="flex" alignItems="center" gap={1.2} sx={{ p: 1.35, border: "1px solid #E2E8F0", borderRadius: 2, bgcolor: "#FFFFFF" }}>
                <Box sx={{ width: 35, height: 35, borderRadius: 2, display: "grid", placeItems: "center", bgcolor: `${signal.color}14`, color: signal.color, flexShrink: 0 }}><Icon size={18} /></Box>
                <Box minWidth={0} flex={1}><Typography fontSize={11.5} fontWeight={750}>{title}</Typography><Typography fontSize={10} color="text.secondary">+{signal.points} points · {alreadyActive ? "already counted" : "new type"}</Typography></Box>
                <Button size="small" variant="outlined" onClick={() => simulate(type)} aria-label={`Simulate ${title}`}>Add</Button>
              </Box>;
            })}
          </Box>
        </Card>
      </Stack>
      <Stack spacing={2}>
        <Card sx={{ p: 2.2 }}>
          <Box display="flex" alignItems="center" gap={0.9} mb={1.2}><Activity size={17} color="#2563EB" /><Typography fontWeight={750} fontSize={15}>Scoring and rule check</Typography></Box>
          <Box sx={{ p: 1.3, borderRadius: 1.7, bgcolor: "#F8FAFC", mb: 1.1 }}><Typography fontSize={10} color="text.secondary" mb={0.4}>SCORE ARITHMETIC</Typography><Typography fontSize={12} fontWeight={750}>{arithmetic}</Typography><Typography fontSize={11} color="text.secondary" mt={0.5}>Total = {result.score} / 100 · categories counted once</Typography></Box>
          <Stack spacing={1}>
            <Box display="flex" justifyContent="space-between" gap={1}><Typography fontSize={11} color="text.secondary">Unique types in 14-day window</Typography><Typography fontSize={11} fontWeight={800}>{result.uniqueSignalCount} / 2 minimum</Typography></Box>
            <Box display="flex" justifyContent="space-between" gap={1}><Typography fontSize={11} color="text.secondary">Action score threshold</Typography><Typography fontSize={11} fontWeight={800}>{result.actionLevel} · {result.score >= 65 ? "65+" : result.score >= 40 ? "40–64" : "0–39"}</Typography></Box>
            <Box display="flex" justifyContent="space-between" gap={1}><Typography fontSize={11} color="text.secondary">2-Signal Rule</Typography><Typography fontSize={11} fontWeight={800} color={result.uniqueSignalCount >= 2 ? "success.main" : "warning.dark"}>{result.uniqueSignalCount >= 2 ? "Passed" : "Waiting for a different type"}</Typography></Box>
          </Stack>
          <Alert severity={result.alertEligible ? "error" : result.actionLevel === "YELLOW" ? "warning" : "success"} sx={{ mt: 1.3, "& .MuiAlert-message": { fontSize: 10.5 } }}>{result.explanation}</Alert>
        </Card>
        <Card sx={{ p: 2.2 }}>
          <Box display="flex" alignItems="center" gap={0.8}><ShieldCheck size={17} color="#0F766E" /><Typography fontWeight={750} fontSize={14}>Workflow feedback</Typography></Box>
          {result.alertEligible ? activeTask ? <Box mt={1.1}>
            <Alert severity="success" sx={{ mb: 1, "& .MuiAlert-message": { fontSize: 10.5 } }}>RED priority task created with a 48-hour SLA.</Alert>
            <Typography fontSize={11} fontWeight={700}>{student.name} · Drift Score {result.score}</Typography><Box mt={0.7}><SLATimer task={activeTask} /></Box>
            <Typography fontSize={10.5} color="text.secondary" mt={0.8}>Recommended action: send a friendly check-in, then record the student's response and next step.</Typography>
            <Stack direction="row" gap={0.8} mt={1.2}><Button size="small" variant="contained" onClick={() => navigate(`/students/${student.id}`)}>Open workflow</Button><Button size="small" variant="outlined" onClick={() => navigate("/priority?level=RED")}>Priority queue</Button></Stack>
          </Box> : <Typography fontSize={11} color="text.secondary" mt={1}>RED criteria are met. A new task will be created if there is no active case.</Typography> : <Box mt={1}><Typography fontSize={11} color="text.secondary">{result.actionLevel === "YELLOW" ? "Automatic monitoring only. No advisor alert yet." : "No priority task is needed at this score."}</Typography></Box>}
        </Card>
        <Alert severity="info" sx={{ "& .MuiAlert-message": { fontSize: 10.5 } }}>Academic advisors see study-related signals only. Clinical and counselling records are locked from this workspace.</Alert>
      </Stack>
    </Box>
    <Box mt={1.4} display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1}><Typography fontSize={10.5} color="text.secondary">Every change updates the Priority Queue, Student Timeline, dashboard, activity feed and local demo storage.</Typography><Button size="small" onClick={() => navigate(`/students/${student?.id}`)}>View student timeline</Button></Box>
  </Box>;
}

export default EventSimulator;
