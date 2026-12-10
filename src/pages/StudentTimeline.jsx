import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Alert, Box, Button, Card, Checkbox, Chip, Dialog, DialogActions, DialogContent, DialogTitle, FormControl, FormControlLabel, InputLabel, MenuItem, Select, Stack, Typography } from "@mui/material";
import { ArrowLeft, BookOpenCheck, CalendarClock, CheckCircle2, LockKeyhole, ShieldAlert } from "lucide-react";
import { useAppState } from "../context/useAppState";
import { calculateScore } from "../utils/scoring";
import { SIGNAL_TYPES } from "../data/signalConfig";
import RiskBadge from "../components/priority/RiskBadge";
import BaselineComparison from "../components/student/BaselineComparison";
import EngagementChart from "../components/student/EngagementChart";
import PrivacyWall from "../components/student/PrivacyWall";
import CaseStatusCard from "../components/intervention/CaseStatusCard";
import CheckInDialog from "../components/intervention/CheckInDialog";

function StudentTimeline() {
  const { studentId } = useParams();
  const navigate = useNavigate();
  const { state, dispatch, notify } = useAppState();
  const [referralOpen, setReferralOpen] = useState(false);
  const [consent, setConsent] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [checkInOpen, setCheckInOpen] = useState(false);
  const student = state.students.find((entry) => entry.id === studentId) ?? state.students[0];
  const result = useMemo(() => student ? calculateScore(student.signals) : null, [student]);
  const task = state.tasks.filter((entry) => entry.studentId === student?.id).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];
  useEffect(() => {
    if (window.location.hash === "#signals") requestAnimationFrame(() => document.getElementById("signals")?.scrollIntoView({ behavior: "smooth" }));
  }, [studentId]);
  const selectStudent = (id) => navigate(`/students/${id}`);
  const signalRows = [...(student?.signals ?? [])].sort((a, b) => new Date(b.date) - new Date(a.date));
  const activeIds = new Set(result?.windowSignals.map((signal) => signal.id));
  const countedTypes = new Set();
  const referral = () => {
    if (!consent || !task) return;
    dispatch({ type: "WARM_REFERRAL", taskId: task.id, consent: true });
    notify("Consent recorded. Warm referral initiated (simulated).", "success");
    setReferralOpen(false);
    setConsent(false);
  };
  if (!student) return null;
  return <Box>
    <Box display="flex" justifyContent="space-between" alignItems={{ xs: "flex-start", sm: "center" }} flexWrap="wrap" gap={1.2} mb={2.2}>
      <Box><Button size="small" startIcon={<ArrowLeft size={15} />} onClick={() => navigate("/priority")} sx={{ mb: 0.6, ml: -1 }}>Priority queue</Button>
        <Typography variant="h4" fontWeight={750} fontSize={{ xs: 24, md: 29 }}>Student Timeline</Typography>
        <Typography color="text.secondary" fontSize={12} mt={0.4}>Study engagement and safe academic signals compared with a personal baseline.</Typography></Box>
      <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 250 } }}>
        <InputLabel id="student-select-label">Select student</InputLabel>
        <Select labelId="student-select-label" label="Select student" value={student.id} onChange={(event) => selectStudent(event.target.value)}>
          {state.students.map((entry) => <MenuItem key={entry.id} value={entry.id}>{entry.name} · {entry.id}</MenuItem>)}
        </Select>
      </FormControl>
    </Box>
    <Card sx={{ p: { xs: 1.7, md: 2.2 }, mb: 2 }}>
      <Box display="flex" justifyContent="space-between" alignItems="flex-start" gap={2} flexWrap="wrap">
        <Box><Typography fontSize={21} fontWeight={800}>{student.name}</Typography><Typography color="text.secondary" fontSize={11.5} mt={0.25}>{student.id} · {student.department} · {student.year}</Typography>
          <Box display="flex" gap={0.7} alignItems="center" flexWrap="wrap" mt={1}><RiskBadge result={result} /><Chip size="small" label={task?.closedAt ? "Case closed" : task ? "Case open" : "Automatic monitoring"} sx={{ fontSize: 10, fontWeight: 700 }} /></Box>
        </Box>
        <Box display="flex" alignItems="center" gap={1.5}><Box textAlign="right"><Typography fontSize={29} fontWeight={850} lineHeight={1}>{result.score}</Typography><Typography fontSize={9.5} color="text.secondary" letterSpacing={0.6}>DRIFT SCORE / 100</Typography></Box><Box sx={{ width: 1, height: 42, bgcolor: "divider" }} /><Typography maxWidth={260} fontSize={11} color="text.secondary">{result.explanation}</Typography></Box>
      </Box>
    </Card>
    <Box mb={2.1}><BaselineComparison baseline={student.baseline} current={student.current} /></Box>
    <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", xl: "minmax(0,1.25fr) minmax(340px,0.85fr)" }, gap: 2, mb: 2 }}>
      <EngagementChart data={student.activity} />
      <Stack spacing={2}>
        <Card sx={{ p: 2.2 }}>
          <Box display="flex" alignItems="center" gap={1} mb={1.2}><BookOpenCheck size={18} color="#2563EB" /><Box><Typography fontSize={14} fontWeight={750}>Drift Score breakdown</Typography><Typography color="text.secondary" fontSize={10.5}>Distinct qualifying signal types · rolling 14 days</Typography></Box></Box>
          <Stack spacing={0.8}>
            {result.qualifyingSignals.length ? result.qualifyingSignals.map((signal) => <Box key={signal.key} display="flex" justifyContent="space-between" alignItems="center" sx={{ p: 1, bgcolor: "#F8FAFC", borderRadius: 1.5 }}><Box><Typography fontSize={11.5} fontWeight={700}>{signal.label}</Typography><Typography fontSize={9.5} color="text.secondary">{signal.condition}</Typography></Box><Typography fontSize={13} fontWeight={800} color="primary.main">+{signal.points}</Typography></Box>) : <Typography fontSize={11} color="text.secondary">No signal contributions in the current rolling window.</Typography>}
          </Stack>
          <Box display="flex" justifyContent="space-between" alignItems="center" mt={1.3} pt={1} borderTop="1px solid #E2E8F0"><Typography fontSize={12} fontWeight={750}>Current score</Typography><Typography fontSize={18} fontWeight={850}>{result.score} / 100</Typography></Box>
          <Alert severity={result.alertEligible ? "error" : result.actionLevel === "YELLOW" ? "warning" : "success"} icon={<ShieldAlert size={17} />} sx={{ mt: 1.2, py: 0.15, "& .MuiAlert-message": { fontSize: 10.5 } }}>{result.explanation} {result.uniqueSignalCount}/2 distinct types required.</Alert>
        </Card>
        <PrivacyWall />
      </Stack>
    </Box>
    <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", lg: "minmax(0,1.1fr) minmax(340px,0.9fr)" }, gap: 2 }}>
      <Card id="signals" sx={{ p: 2.2, scrollMarginTop: 80 }}>
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={1.2}><Box><Typography fontWeight={750} fontSize={15}>Signal history</Typography><Typography fontSize={10.5} color="text.secondary">Academic and campus signals only</Typography></Box><CalendarClock size={18} color="#64748B" /></Box>
        {signalRows.length ? <Stack spacing={0}>
          {signalRows.map((signal) => {
            const inWindow = activeIds.has(signal.id);
            const isUnique = inWindow && !countedTypes.has(signal.type);
            if (inWindow) countedTypes.add(signal.type);
            const config = SIGNAL_TYPES[signal.type];
            return <Box key={signal.id} display="flex" gap={1.1} py={1} sx={{ borderTop: "1px solid #F1F5F9" }}>
              <Box sx={{ width: 9, height: 9, borderRadius: "50%", bgcolor: config?.color ?? "#94A3B8", mt: 0.7, flexShrink: 0 }} />
              <Box flex={1}><Box display="flex" justifyContent="space-between" gap={1}><Typography fontSize={11.5} fontWeight={750}>{config?.label ?? signal.type}</Typography><Typography fontSize={9.5} color="text.secondary" whiteSpace="nowrap">{new Date(signal.date).toLocaleDateString()}</Typography></Box>
                <Typography fontSize={10.5} color="text.secondary" mt={0.25}>{signal.description}</Typography>
                <Box display="flex" alignItems="center" gap={0.7} mt={0.5}><Chip size="small" label={inWindow ? (isUnique ? `Counts as a type · +${config.points}` : "Repeat type · no extra points") : signal.stabilizedAt ? "Aged out · 2-week stability" : "Outside 14-day window"} sx={{ height: 19, fontSize: 9, bgcolor: inWindow && isUnique ? "#EFF6FF" : "#F8FAFC" }} />{signal.source === "Advisor simulation" && <Chip size="small" label="Simulated" sx={{ height: 19, fontSize: 9 }} />}</Box>
              </Box>
            </Box>;
          })}
        </Stack> : <Box py={2}><Typography color="text.secondary" fontSize={12}>No signal history for this student. Routine engagement remains within their personal baseline.</Typography></Box>}
      </Card>
      <Stack spacing={2}>
        <CaseStatusCard task={task} onCheckIn={() => setCheckInOpen(true)} onReferral={() => { setConsent(false); setReferralOpen(true); }} onHistory={() => setHistoryOpen(true)} />
        <Alert severity="info" icon={<LockKeyhole size={16} />} sx={{ "& .MuiAlert-message": { fontSize: 10.5 } }}>Warm referrals are simulated and require documented student consent. No private clinical data is shown here.</Alert>
      </Stack>
    </Box>
    <CheckInDialog open={checkInOpen} onClose={() => setCheckInOpen(false)} student={student} task={task} />
    <Dialog open={referralOpen} onClose={() => setReferralOpen(false)} maxWidth="sm" fullWidth>
      <DialogTitle>Consent-based warm referral</DialogTitle><DialogContent>
        <Typography color="text.secondary" fontSize={13} mb={1.5}>This simulated action shares the student's safe academic context with authorized wellbeing personnel only. Private wellbeing records remain outside the advisor workspace.</Typography>
        <Alert severity="info" sx={{ mb: 1.4, fontSize: 12 }}>Confirm that the student explicitly agreed to the referral before continuing.</Alert>
        <FormControlLabel control={<Checkbox checked={consent} onChange={(event) => setConsent(event.target.checked)} />} label={<Typography fontSize={12}>The student gave explicit permission to share relevant context.</Typography>} />
      </DialogContent><DialogActions sx={{ p: 2.5, pt: 0 }}><Button onClick={() => setReferralOpen(false)} color="inherit">Cancel</Button><Button variant="contained" disabled={!consent} onClick={referral}>Record consent and refer</Button></DialogActions>
    </Dialog>
    <Dialog open={historyOpen} onClose={() => setHistoryOpen(false)} fullWidth maxWidth="sm"><DialogTitle>Case history · {student.name}</DialogTitle><DialogContent>
      {task?.history?.length ? <Stack spacing={1.2} py={0.5}>{task.history.map((item, index) => <Box key={`${item.at}-${index}`} display="flex" gap={1}><CheckCircle2 size={15} color="#0F766E" /><Box><Typography fontSize={12} fontWeight={700}>{item.label}</Typography><Typography fontSize={10} color="text.secondary">{new Date(item.at).toLocaleString()}</Typography></Box></Box>)}</Stack> : <Typography color="text.secondary" fontSize={12}>No case history is recorded for this student.</Typography>}
    </DialogContent><DialogActions><Button onClick={() => setHistoryOpen(false)}>Close</Button></DialogActions></Dialog>
  </Box>;
}

export default StudentTimeline;
