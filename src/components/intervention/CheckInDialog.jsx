import { useState } from "react";
import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField, Typography } from "@mui/material";
import { Check, Copy, HeartHandshake, MessageCircle, Send } from "lucide-react";
import { useAppState } from "../../context/useAppState";

const TEMPLATE = "Hi [Student Name], just checking in — I noticed this week looked heavy with labs and deadlines. Want to grab a quick 10-minute chat or see if we can help with your schedule?";
const responseOptions = [
  { key: "small-stress", label: "Small stress", detail: "Offer deadline flexibility and peer tutoring." },
  { key: "deeper-support", label: "Needs deeper support", detail: "Ask permission before a warm referral." },
  { key: "no-response", label: "No response", detail: "Continue the 48-hour timer and flag overdue cases." },
];

export default function CheckInDialog({ open, onClose, student, task }) {
  const { state, dispatch, notify } = useAppState();
  const [draft, setDraft] = useState(null);
  const currentTask = state.tasks.find((entry) => entry.id === task?.id) ?? task;
  if (!student || !currentTask) return null;
  const displayMessage = draft?.studentId === student.id ? draft.message : TEMPLATE.replace("[Student Name]", student.name.split(" ")[0]);
  const copyMessage = async () => {
    try { await navigator.clipboard.writeText(displayMessage); notify("Check-in message copied."); }
    catch { notify("Clipboard access is unavailable in this browser.", "warning"); }
  };
  const markSent = () => { dispatch({ type: "SEND_CHECKIN", taskId: currentTask.id }); notify("Check-in marked as sent (simulated).", "success"); };
  const simulateResponse = (option) => {
    dispatch({ type: "STUDENT_RESPONSE", taskId: currentTask.id, response: option.key, label: option.label });
    notify(`Demo response recorded: ${option.label}.`);
  };
  const sent = Boolean(currentTask.sentAt);
  return <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
    <DialogTitle sx={{ pb: 0.5 }}>Friendly check-in</DialogTitle>
    <DialogContent>
      <Typography color="text.secondary" fontSize={13} mb={2}>A warm, non-judgmental message for {student.name}. Sending is simulated in this prototype.</Typography>
      {!sent ? <>
        <TextField fullWidth multiline minRows={4} label="Message" value={displayMessage} onChange={(event) => setDraft({ studentId: student.id, message: event.target.value })} />
        <Button startIcon={<Copy size={16} />} onClick={copyMessage} sx={{ mt: 1 }}>Copy message</Button>
      </> : <Stack spacing={2}>
        <Alert severity="success" icon={<Check size={18} />}>Marked as sent at {new Date(currentTask.sentAt).toLocaleString()} · simulated only</Alert>
        {currentTask.response ? <Alert severity="info" icon={<MessageCircle size={18} />}>Demo response recorded: {responseOptions.find((option) => option.key === currentTask.response)?.label ?? currentTask.response}.</Alert> : <>
          <Typography fontWeight={700} fontSize={13}>Simulate student response</Typography>
          {responseOptions.map((option) => <Box key={option.key} display="flex" alignItems="center" justifyContent="space-between" gap={2} sx={{ p: 1.25, border: "1px solid #E2E8F0", borderRadius: 2 }}>
            <Box><Typography fontSize={13} fontWeight={700}>{option.label}</Typography><Typography fontSize={11} color="text.secondary">{option.detail}</Typography></Box>
            <Button size="small" variant="outlined" onClick={() => simulateResponse(option)}>Record</Button>
          </Box>)}
        </>}
        {currentTask.response === "deeper-support" && currentTask.status !== "referral-initiated" && <Alert severity="warning" icon={<HeartHandshake size={18} />}>Use the consent-based referral action on the student timeline to continue.</Alert>}
        {currentTask.response === "small-stress" && currentTask.status === "support-offered" && <Button variant="outlined" onClick={() => { dispatch({ type: "COMPLETE_FOLLOWUP", taskId: currentTask.id, note: "Deadline flexibility and peer tutoring offered" }); notify("Support follow-up recorded."); }}>Record flexibility + peer tutoring offered</Button>}
      </Stack>}
    </DialogContent>
    <DialogActions sx={{ p: 2.5, pt: 0 }}>
      <Button onClick={onClose} color="inherit">Close</Button>
      {!sent && <Button variant="contained" startIcon={<Send size={16} />} disabled={!displayMessage.trim()} onClick={markSent}>Mark as sent</Button>}
    </DialogActions>
  </Dialog>;
}
