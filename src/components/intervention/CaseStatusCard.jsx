import { Box, Button, Card, Chip, LinearProgress, Stack, Typography } from "@mui/material";
import { CheckCircle2, History, Send } from "lucide-react";
import { useAppState } from "../../context/useAppState";
import SLATimer from "../priority/SLATimer";
import { getSlaState } from "../../utils/dateUtils";

const statusLabels = {
  pending: "Check-in pending", "check-in-sent": "Check-in sent", "support-offered": "Support offered",
  "consent-pending": "Consent pending", "referral-initiated": "Warm referral initiated",
  "no-response": "No response yet", "follow-up-completed": "Follow-up complete", closed: "Case closed",
};

export default function CaseStatusCard({ task, onCheckIn, onReferral, onHistory }) {
  const { dispatch, notify } = useAppState();
  if (!task) return <Card sx={{ p: 2.2 }}><Typography fontWeight={700}>No open check-in case</Typography><Typography color="text.secondary" fontSize={12} mt={0.5}>A priority task is created when a RED score also meets the 2-Signal Rule.</Typography></Card>;
  const status = getSlaState(task);
  const isClosed = Boolean(task.closedAt);
  const progress = isClosed ? 100 : task.stabilizationStartedAt ? 70 : task.followUpAt ? 48 : task.referralAt ? 38 : task.responseAt ? 25 : task.sentAt ? 10 : 0;
  const progressLabel = isClosed ? "Complete" : task.stabilizationStartedAt ? "Stabilization in progress" : task.followUpAt ? "Support recorded" : task.responseAt ? "Student response recorded" : task.sentAt ? "Check-in sent · awaiting response" : "Waiting for advisor action";
  const canStabilize = !isClosed && Boolean((task.responseAt && task.response !== "no-response") || task.followUpAt);
  const closeCase = () => { dispatch({ type: "STABILIZE_CASE", taskId: task.id }); notify("Two-week stabilization simulated and case closed."); };
  return <Card sx={{ p: 2.2 }}>
    <Stack direction="row" justifyContent="space-between" alignItems="flex-start" gap={1}>
      <Box><Typography fontWeight={750} fontSize={14}>48-hour check-in workflow</Typography><Typography color="text.secondary" fontSize={11} mt={0.35}>Created {new Date(task.createdAt).toLocaleString()}</Typography></Box>
      <Chip size="small" label={statusLabels[task.status] ?? task.status} sx={{ fontWeight: 700, bgcolor: isClosed ? "#DCFCE7" : "#EFF6FF", color: isClosed ? "#166534" : "#1D4ED8" }} />
    </Stack>
    <Box mt={1.4}><SLATimer task={task} /><Typography fontSize={11} color="text.secondary" mt={0.4}>{status.overdue ? "Escalate to the senior student-support lead." : "Due " + new Date(task.deadlineAt).toLocaleString()}</Typography></Box>
    <Box mt={2}>
      <Box display="flex" justifyContent="space-between" mb={0.5}><Typography fontSize={12} fontWeight={700}>Two-week stabilization</Typography><Typography fontSize={11} color="text.secondary">{progressLabel}</Typography></Box>
      <LinearProgress variant="determinate" value={progress} sx={{ height: 7, borderRadius: 5, bgcolor: "#E2E8F0", "& .MuiLinearProgress-bar": { bgcolor: isClosed ? "#16A34A" : "#0F766E", borderRadius: 5 } }} />
      <Typography fontSize={10.5} color="text.secondary" mt={0.5}>{isClosed ? `Stabilized and closed ${new Date(task.closedAt).toLocaleString()}` : "A response or completed intervention is required before the 14-day stabilization close."}</Typography>
    </Box>
    <Stack direction="row" flexWrap="wrap" gap={0.8} mt={1.7}>
      {!isClosed && <Button size="small" variant="contained" startIcon={<Send size={14} />} onClick={onCheckIn}>{task.sentAt ? "View check-in" : "Send check-in"}</Button>}
      {!isClosed && task.response === "deeper-support" && task.status !== "referral-initiated" && <Button size="small" variant="outlined" onClick={onReferral}>Warm referral</Button>}
      {!isClosed && task.sentAt && !task.followUpAt && <Button size="small" variant="outlined" startIcon={<CheckCircle2 size={14} />} onClick={() => { dispatch({ type: "COMPLETE_FOLLOWUP", taskId: task.id, note: "Advisor follow-up completed" }); notify("Follow-up recorded; stabilization monitoring can begin."); }}>Mark follow-up complete</Button>}
      {canStabilize && <Button size="small" color="success" variant="outlined" onClick={closeCase}>Simulate 2 weeks + close</Button>}
      <Button size="small" color="inherit" startIcon={<History size={14} />} onClick={onHistory}>Case history</Button>
    </Stack>
    {task.response === "no-response" && status.overdue && <Typography fontSize={11} color="error.main" mt={1}>SLA expired — senior student-support lead follow-up is due.</Typography>}
  </Card>;
}
