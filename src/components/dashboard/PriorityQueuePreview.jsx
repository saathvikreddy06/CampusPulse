import { Box, Button, Card, Chip, Stack, Typography } from "@mui/material";
import { ArrowRight, ExternalLink } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { calculateScore } from "../../utils/scoring";
import { getSlaState } from "../../utils/dateUtils";
import RiskBadge from "../priority/RiskBadge";
import SLATimer from "../priority/SLATimer";

function initials(name) {
  return name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase();
}

export default function PriorityQueuePreview({ students, tasks, onCheckIn }) {
  const navigate = useNavigate();
  const priorityRows = students
    .map((student) => ({ student, result: calculateScore(student.signals) }))
    .filter((entry) => entry.result.alertEligible)
    .sort((a, b) => b.result.score - a.result.score);

  const activeCases = priorityRows.filter(({ student }) =>
    tasks.some((task) => task.studentId === student.id && !task.closedAt)
  ).length;
  const rows = priorityRows.slice(0, 4);

  return (
    <Card sx={{ p: { xs: 1.75, sm: 2.25 }, borderRadius: 3, minWidth: 0 }}>
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1.5, flexWrap: "wrap", mb: 1.6 }}>
        <Box sx={{ minWidth: 0 }}>
          <Typography fontWeight={780} fontSize={16}>Priority Queue</Typography>
          <Typography color="text.secondary" fontSize={11.5} mt={0.35}>
            Students requiring timely advisor attention
          </Typography>
        </Box>
        <Stack direction="row" spacing={0.75} alignItems="center">
          <Chip
            size="small"
            label={activeCases + " active " + (activeCases === 1 ? "case" : "cases")}
            sx={{ height: 25, bgcolor: "#FEF2F2", color: "#B91C1C", fontWeight: 750, fontSize: 10.5 }}
          />
          <Button size="small" endIcon={<ArrowRight size={15} />} onClick={() => navigate("/priority")}>
            View all
          </Button>
        </Stack>
      </Box>

      {rows.length === 0 ? (
        <Box sx={{ py: 5, textAlign: "center", border: "1px dashed #CBD5E1", borderRadius: 2.5, bgcolor: "#FAFCFF" }}>
          <Typography color="#334155" fontSize={13} fontWeight={700}>No RED check-ins are open</Typography>
          <Typography color="text.secondary" fontSize={11.5} mt={0.45}>
            New cases will appear here when the existing scoring rules are met.
          </Typography>
        </Box>
      ) : (
        <Stack spacing={1}>
          {rows.map(({ student, result }) => {
            const task = tasks.find((entry) => entry.studentId === student.id && !entry.closedAt);
            const sla = task ? getSlaState(task) : null;
            const slaTint = sla?.overdue
              ? { color: "#B91C1C", bgcolor: "#FEF2F2", borderColor: "#FECACA" }
              : sla?.dueSoon
                ? { color: "#92400E", bgcolor: "#FFFBEB", borderColor: "#FDE68A" }
                : { color: "#475569", bgcolor: "#F8FAFC", borderColor: "#E2E8F0" };

            return (
              <Box
                component="article"
                key={student.id}
                sx={{
                  p: { xs: 1.2, sm: 1.5 },
                  border: "1px solid",
                  borderColor: sla?.overdue ? "#FECACA" : "#E2E8F0",
                  borderRadius: 2.5,
                  bgcolor: sla?.overdue ? "#FFFBFB" : "#FFFFFF",
                  transition: "border-color 160ms ease, box-shadow 160ms ease, transform 160ms ease",
                  "&:hover": { borderColor: "#BFDBFE", boxShadow: "0 6px 18px rgba(15,23,42,.06)", transform: "translateY(-1px)" },
                }}
              >
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 1.2 }}>
                  <Box
                    component={Link}
                    to={"/students/" + student.id}
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1.15,
                      minWidth: 0,
                      flex: 1,
                      color: "inherit",
                      textDecoration: "none",
                      borderRadius: 1,
                      "&:focus-visible": { outline: "3px solid #93C5FD", outlineOffset: 2 },
                    }}
                  >
                    <Box sx={{ width: 36, height: 36, borderRadius: 2.25, display: "grid", placeItems: "center", bgcolor: "#EFF6FF", color: "#1D4ED8", fontSize: 11.5, fontWeight: 800, flexShrink: 0 }}>
                      {initials(student.name)}
                    </Box>
                    <Box minWidth={0}>
                      <Typography fontSize={13} fontWeight={750} noWrap>{student.name}</Typography>
                      <Typography fontSize={10.5} color="text.secondary" sx={{ overflowWrap: "anywhere" }}>
                        {student.id} · {student.department} · {student.year}
                      </Typography>
                    </Box>
                  </Box>

                  <Box sx={{ minWidth: 64, px: 0.9, py: 0.55, borderRadius: 2, bgcolor: "#F8FAFC", textAlign: "center", flexShrink: 0 }}>
                    <Typography fontSize={20} fontWeight={850} lineHeight={1.05} color="#0F172A">{result.score}</Typography>
                    <Typography fontSize={8.5} fontWeight={800} letterSpacing={0.8} color="#64748B">DRIFT SCORE</Typography>
                  </Box>
                </Box>

                <Stack direction="row" gap={0.55} flexWrap="wrap" useFlexGap sx={{ mt: 1.15, mb: 1.15 }}>
                  {result.qualifyingSignals.map((signal) => (
                    <Chip
                      key={signal.key}
                      size="small"
                      title={signal.label}
                      label={signal.shortLabel + " +" + signal.points}
                      sx={{
                        height: 23,
                        bgcolor: signal.color + "14",
                        color: signal.color,
                        border: "1px solid " + signal.color + "35",
                        fontWeight: 700,
                        fontSize: 10,
                      }}
                    />
                  ))}
                </Stack>

                <Box sx={{ display: "flex", alignItems: { xs: "flex-start", sm: "center" }, justifyContent: "space-between", gap: 1.1, flexWrap: "wrap" }}>
                  <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap" useFlexGap>
                    <RiskBadge result={result} compact />
                    {task ? (
                      <Box sx={{ px: 0.9, py: 0.55, border: "1px solid", borderColor: slaTint.borderColor, borderRadius: 2, bgcolor: slaTint.bgcolor, color: slaTint.color }}>
                        <SLATimer task={task} compact />
                      </Box>
                    ) : (
                      <Chip size="small" variant="outlined" label="No open follow-up" sx={{ height: 25, fontSize: 10, color: "#64748B" }} />
                    )}
                  </Stack>
                  <Stack direction="row" spacing={0.4} alignItems="center">
                    <Button
                      component={Link}
                      to={"/students/" + student.id}
                      size="small"
                      endIcon={<ExternalLink size={13} />}
                      sx={{ px: 1, minWidth: 0 }}
                    >
                      View details
                    </Button>
                    {task && (
                      <Button size="small" variant="contained" onClick={() => onCheckIn(student, task)} sx={{ px: 1.25, minWidth: 0 }}>
                        Check in
                      </Button>
                    )}
                  </Stack>
                </Box>
              </Box>
            );
          })}
        </Stack>
      )}
    </Card>
  );
}
