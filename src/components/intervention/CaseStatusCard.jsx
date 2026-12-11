
import {
  Box, Button, Card, Chip,
  LinearProgress, Stack, Typography
} from "@mui/material";
import {
  CheckCircle2, History, Send,
  Clock, ClipboardCheck
} from "lucide-react";
import { useAppState } from "../../context/useAppState";
import SLATimer from "../priority/SLATimer";
import { getSlaState } from "../../utils/dateUtils";

const statusLabels = {
  pending: "Check-in pending",
  "check-in-sent": "Check-in sent",
  "support-offered": "Support offered",
  "consent-pending": "Consent pending",
  "referral-initiated": "Warm referral initiated",
  "no-response": "No response yet",
  "follow-up-completed": "Follow-up complete",
  closed: "Case closed",
};

export default function CaseStatusCard({
  task, onCheckIn, onReferral, onHistory
}) {
  const { dispatch, notify } = useAppState();

  if (!task) {
    return (
      <Card sx={{ p: 2.5 }}>
        <Box sx={{
          display: "flex",
          alignItems: "center",
          gap: 1.2,
          mb: 1
        }}>
          <Box sx={{
            width: 36,
            height: 36,
            borderRadius: "10px",
            bgcolor: "#F0FDF4",
            color: "#16A34A",
            display: "grid",
            placeItems: "center"
          }}>
            <CheckCircle2 size={20} />
          </Box>

          <Typography sx={{
            fontSize: 15,
            fontWeight: 700
          }}>
            No open check-in case
          </Typography>
        </Box>

        <Typography sx={{
          color: "text.secondary",
          fontSize: 12,
          lineHeight: 1.7
        }}>
          A priority task is created when a RED score also
          meets the 2-Signal Rule.
        </Typography>
      </Card>
    );
  }

  const status = getSlaState(task);
  const isClosed = Boolean(task.closedAt);

  const progress = isClosed ? 100
    : task.stabilizationStartedAt ? 70
    : task.followUpAt ? 48
    : task.referralAt ? 38
    : task.responseAt ? 25
    : task.sentAt ? 10
    : 0;

  const progressLabel = isClosed
    ? "Complete"
    : task.stabilizationStartedAt
      ? "Stabilization in progress"
      : task.followUpAt
        ? "Support recorded"
        : task.responseAt
          ? "Student response recorded"
          : task.sentAt
            ? "Check-in sent · awaiting response"
            : "Waiting for advisor action";

  const canStabilize = !isClosed && Boolean(
    (task.responseAt && task.response !== "no-response")
    || task.followUpAt
  );

  const closeCase = () => {
    dispatch({
      type: "STABILIZE_CASE",
      taskId: task.id
    });
    notify("Two-week stabilization simulated and case closed.");
  };

  return (
    <Card sx={{ p: 2.5, minWidth: 0 }}>

      {/* Workflow heading */}
      <Box sx={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        flexWrap: "wrap",
        gap: 1.2,
        mb: 2
      }}>
        <Box sx={{
          display: "flex",
          alignItems: "center",
          gap: 1.2
        }}>
          <Box sx={{
            width: 38,
            height: 38,
            borderRadius: "10px",
            bgcolor: "#EFF6FF",
            color: "#2563EB",
            display: "grid",
            placeItems: "center",
            flexShrink: 0
          }}>
            <ClipboardCheck size={20} />
          </Box>

          <Box>
            <Typography sx={{
              fontSize: 15,
              fontWeight: 750
            }}>
              48-hour check-in workflow
            </Typography>

            <Typography sx={{
              color: "text.secondary",
              fontSize: 11,
              mt: 0.4
            }}>
              Created {new Date(task.createdAt).toLocaleString()}
            </Typography>
          </Box>
        </Box>

        <Chip
          size="small"
          label={statusLabels[task.status] ?? task.status}
          sx={{
            fontSize: 10,
            fontWeight: 700,
            bgcolor: isClosed ? "#DCFCE7" : "#EFF6FF",
            color: isClosed ? "#166534" : "#1D4ED8"
          }}
        />
      </Box>

      {/* SLA status */}
      <Box sx={{
        p: 1.5,
        borderRadius: "9px",
        bgcolor: status.overdue && !isClosed
          ? "#FEF2F2"
          : "#F8FAFC",
        border: `1px solid ${
          status.overdue && !isClosed
            ? "#FECACA"
            : "#E2E8F0"
        }`
      }}>
        <Typography sx={{
          fontSize: 11,
          fontWeight: 600,
          color: "text.secondary",
          mb: 0.8
        }}>
          RESPONSE DEADLINE
        </Typography>

        <SLATimer task={task} />

        <Typography sx={{
          fontSize: 11,
          color: status.overdue && !isClosed
            ? "#B91C1C"
            : "text.secondary",
          mt: 0.7,
          lineHeight: 1.6
        }}>
          {status.overdue
            ? "Escalate to the senior student-support lead."
            : "Due " + new Date(task.deadlineAt).toLocaleString()}
        </Typography>
      </Box>

      {/* Stabilization progress */}
      <Box sx={{ mt: 2.2 }}>
        <Box sx={{
          display: "flex",
          alignItems: "center",
          gap: 0.8,
          mb: 1
        }}>
          <Clock size={15} color="#0F766E" />

          <Typography sx={{
            fontSize: 13,
            fontWeight: 700
          }}>
            Two-week stabilization
          </Typography>
        </Box>

        <Typography sx={{
          fontSize: 11,
          color: "text.secondary",
          mb: 0.8
        }}>
          {progressLabel}
        </Typography>

        <LinearProgress
          variant="determinate"
          value={progress}
          sx={{
            height: 8,
            borderRadius: 5,
            bgcolor: "#E2E8F0",
            "& .MuiLinearProgress-bar": {
              bgcolor: isClosed ? "#16A34A" : "#0F766E",
              borderRadius: 5
            }
          }}
        />

        <Typography sx={{
          fontSize: 11,
          color: "text.secondary",
          mt: 1,
          lineHeight: 1.6
        }}>
          {isClosed
            ? `Stabilized and closed ${new Date(task.closedAt).toLocaleString()}`
            : "A response or completed intervention is required before the 14-day stabilization close."}
        </Typography>
      </Box>

      {/* Advisor actions */}
      <Stack
        direction="row"
        sx={{
          flexWrap: "wrap",
          gap: 1,
          mt: 2,
          pt: 1.8,
          borderTop: "1px solid #E2E8F0"
        }}
      >
        {!isClosed && (
          <Button
            size="small"
            variant="contained"
            startIcon={<Send size={14} />}
            onClick={onCheckIn}
            sx={{ fontSize: 12, boxShadow: "none" }}
          >
            {task.sentAt ? "View check-in" : "Send check-in"}
          </Button>
        )}

        {!isClosed &&
          task.response === "deeper-support" &&
          task.status !== "referral-initiated" && (
            <Button
              size="small"
              variant="outlined"
              onClick={onReferral}
              sx={{ fontSize: 12 }}
            >
              Warm referral
            </Button>
          )}

        {!isClosed && task.sentAt && !task.followUpAt && (
          <Button
            size="small"
            variant="outlined"
            startIcon={<CheckCircle2 size={14} />}
            sx={{ fontSize: 12 }}
            onClick={() => {
              dispatch({
                type: "COMPLETE_FOLLOWUP",
                taskId: task.id,
                note: "Advisor follow-up completed"
              });

              notify(
                "Follow-up recorded; stabilization monitoring can begin."
              );
            }}
          >
            Mark follow-up complete
          </Button>
        )}

        {canStabilize && (
          <Button
            size="small"
            color="success"
            variant="outlined"
            onClick={closeCase}
            sx={{ fontSize: 12 }}
          >
            Simulate 2 weeks + close
          </Button>
        )}

        <Button
          size="small"
          color="inherit"
          startIcon={<History size={14} />}
          onClick={onHistory}
          sx={{ fontSize: 12 }}
        >
          Case history
        </Button>
      </Stack>

      {task.response === "no-response" && status.overdue && (
        <Typography sx={{
          fontSize: 11,
          color: "error.main",
          mt: 1.5,
          p: 1.2,
          bgcolor: "#FEF2F2",
          borderRadius: "8px"
        }}>
          SLA expired — senior student-support lead
          follow-up is due.
        </Typography>
      )}
    </Card>
  );
}
