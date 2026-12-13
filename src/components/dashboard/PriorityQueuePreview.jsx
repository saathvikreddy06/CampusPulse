
import { Box, Button, Card, Chip, Stack, Typography } from "@mui/material";
import { ArrowRight, ExternalLink, AlertTriangle } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { calculateScore } from "../../utils/scoring";
import { getSlaState } from "../../utils/dateUtils";
import RiskBadge from "../priority/RiskBadge";
import SLATimer from "../priority/SLATimer";

function initials(name) {
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function PriorityQueuePreview({ students, tasks, onCheckIn }) {
  const navigate = useNavigate();

  const priorityRows = students
    .map((student) => ({
      student,
      result: calculateScore(student.signals),
    }))
    .filter((entry) => entry.result.alertEligible)
    .sort((a, b) => b.result.score - a.result.score);

  const activeCases = priorityRows.filter(({ student }) =>
    tasks.some(
      (task) => task.studentId === student.id && !task.closedAt
    )
  ).length;

  const rows = priorityRows.slice(0, 4);

  return (
    <Card
      sx={{
        p: { xs: 2, sm: 2.5 },
        borderRadius: 3,
        minWidth: 0,
        border: "1px solid #E2E8F0",
        boxShadow: "0 2px 8px rgba(15,23,42,0.03)",
      }}
    >
      {/* Section header */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1.5,
          flexWrap: "wrap",
          mb: 2,
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
            }}
          >
            <AlertTriangle size={19} color="#DC2626" />

            <Typography
              sx={{
                fontWeight: 750,
                fontSize: 17,
                color: "#0F172A",
              }}
            >
              Priority Queue
            </Typography>
          </Box>

          <Typography
            sx={{
              color: "#64748B",
              fontSize: 12,
              mt: 0.6,
            }}
          >
            Students requiring timely advisor attention
          </Typography>
        </Box>

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            flexWrap: "wrap",
          }}
        >
          <Chip
            size="small"
            label={
              activeCases +
              " active " +
              (activeCases === 1 ? "case" : "cases")
            }
            sx={{
              height: 26,
              bgcolor: "#FEF2F2",
              color: "#B91C1C",
              fontWeight: 750,
              fontSize: 11,
            }}
          />

          <Button
            size="small"
            endIcon={<ArrowRight size={15} />}
            onClick={() => navigate("/priority")}
            sx={{
              textTransform: "none",
              fontWeight: 650,
              fontSize: 12,
            }}
          >
            View all
          </Button>
        </Box>
      </Box>

      {/* Empty state */}
      {rows.length === 0 ? (
        <Box
          sx={{
            py: 5,
            px: 2,
            textAlign: "center",
            border: "1px dashed #CBD5E1",
            borderRadius: 2.5,
            bgcolor: "#FAFCFF",
          }}
        >
          <Typography
            sx={{
              color: "#334155",
              fontSize: 14,
              fontWeight: 750,
            }}
          >
            No RED check-ins are open
          </Typography>

          <Typography
            sx={{
              color: "#64748B",
              fontSize: 12,
              mt: 0.6,
            }}
          >
            New cases will appear here when the existing scoring rules
            are met.
          </Typography>
        </Box>
      ) : (
        <Stack spacing={1.5}>
          {rows.map(({ student, result }) => {
            const task = tasks.find(
              (entry) =>
                entry.studentId === student.id && !entry.closedAt
            );

            const sla = task ? getSlaState(task) : null;

            const slaTint = sla?.overdue
              ? {
                  color: "#B91C1C",
                  bgcolor: "#FEF2F2",
                  borderColor: "#FECACA",
                }
              : sla?.dueSoon
                ? {
                    color: "#92400E",
                    bgcolor: "#FFFBEB",
                    borderColor: "#FDE68A",
                  }
                : {
                    color: "#475569",
                    bgcolor: "#F8FAFC",
                    borderColor: "#E2E8F0",
                  };

            return (
              <Box
                component="article"
                key={student.id}
                sx={{
                  p: { xs: 1.5, sm: 1.75 },
                  border: "1px solid",
                  borderColor: sla?.overdue
                    ? "#FECACA"
                    : "#E2E8F0",
                  borderLeft: `3px solid ${
                    sla?.overdue ? "#DC2626" : "#F87171"
                  }`,
                  borderRadius: 2.5,
                  bgcolor: sla?.overdue ? "#FFFBFB" : "#FFFFFF",
                  transition:
                    "border-color 160ms ease, box-shadow 160ms ease, transform 160ms ease",
                  "&:hover": {
                    boxShadow: "0 5px 16px rgba(15,23,42,0.06)",
                    transform: "translateY(-1px)",
                  },
                }}
              >
                {/* Student details */}
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 1.5,
                  }}
                >
                  <Box
                    component={Link}
                    to={"/students/" + student.id}
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1.2,
                      minWidth: 0,
                      flex: 1,
                      color: "inherit",
                      textDecoration: "none",
                      borderRadius: 1,
                      "&:focus-visible": {
                        outline: "3px solid #93C5FD",
                        outlineOffset: 2,
                      },
                    }}
                  >
                    <Box
                      sx={{
                        width: 42,
                        height: 42,
                        borderRadius: 2.5,
                        display: "grid",
                        placeItems: "center",
                        bgcolor: "#DBEAFE",
                        color: "#1D4ED8",
                        fontSize: 13,
                        fontWeight: 800,
                        flexShrink: 0,
                      }}
                    >
                      {initials(student.name)}
                    </Box>

                    <Box sx={{ minWidth: 0 }}>
                      <Typography
                        noWrap
                        sx={{
                          fontSize: 14,
                          fontWeight: 750,
                          color: "#0F172A",
                        }}
                      >
                        {student.name}
                      </Typography>

                      <Typography
                        sx={{
                          fontSize: 11,
                          color: "#64748B",
                          mt: 0.4,
                          overflowWrap: "anywhere",
                          lineHeight: 1.5,
                        }}
                      >
                        {student.id} · {student.department} ·{" "}
                        {student.year}
                      </Typography>
                    </Box>
                  </Box>

                  {/* Drift score */}
                  <Box
                    sx={{
                      minWidth: 76,
                      px: 1.2,
                      py: 0.8,
                      borderRadius: 2,
                      bgcolor: "#FEF2F2",
                      textAlign: "center",
                      flexShrink: 0,
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: 25,
                        fontWeight: 850,
                        lineHeight: 1.1,
                        color: "#DC2626",
                      }}
                    >
                      {result.score}
                    </Typography>

                    <Typography
                      sx={{
                        fontSize: 9,
                        fontWeight: 750,
                        letterSpacing: 0.5,
                        color: "#64748B",
                        mt: 0.4,
                      }}
                    >
                      DRIFT SCORE
                    </Typography>
                  </Box>
                </Box>

                {/* Signal chips */}
                <Box
                  sx={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 0.65,
                    mt: 1.5,
                    mb: 1.5,
                  }}
                >
                  {result.qualifyingSignals.map((signal) => (
                    <Chip
                      key={signal.key}
                      size="small"
                      title={signal.label}
                      label={
                        signal.shortLabel + " +" + signal.points
                      }
                      sx={{
                        height: 24,
                        bgcolor: signal.color + "14",
                        color: signal.color,
                        border: "1px solid " + signal.color + "35",
                        fontWeight: 700,
                        fontSize: 10.5,
                      }}
                    />
                  ))}
                </Box>

                {/* Status and actions */}
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 1.2,
                    flexWrap: "wrap",
                    pt: 1.3,
                    borderTop: "1px solid #F1E8E8",
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: 0.8,
                    }}
                  >
                    <RiskBadge result={result} compact />

                    {task ? (
                      <Box
                        sx={{
                          px: 1,
                          py: 0.5,
                          border: "1px solid",
                          borderColor: slaTint.borderColor,
                          borderRadius: 2,
                          bgcolor: slaTint.bgcolor,
                          color: slaTint.color,
                          "& .MuiTypography-root": {
                            fontSize: 11,
                            fontWeight: 650,
                          },
                        }}
                      >
                        <SLATimer task={task} compact />
                      </Box>
                    ) : (
                      <Chip
                        size="small"
                        variant="outlined"
                        label="No open follow-up"
                        sx={{
                          height: 25,
                          fontSize: 10,
                          color: "#64748B",
                        }}
                      />
                    )}
                  </Box>

                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 0.6,
                      flexWrap: "wrap",
                    }}
                  >
                    <Button
                      component={Link}
                      to={"/students/" + student.id}
                      size="small"
                      endIcon={<ExternalLink size={13} />}
                      sx={{
                        px: 1,
                        minWidth: 0,
                        textTransform: "none",
                        fontSize: 11.5,
                        fontWeight: 650,
                      }}
                    >
                      View details
                    </Button>

                    {task && (
                      <Button
                        size="small"
                        variant="contained"
                        onClick={() => onCheckIn(student, task)}
                        sx={{
                          px: 1.5,
                          minWidth: 0,
                          borderRadius: 2,
                          textTransform: "none",
                          fontSize: 11.5,
                          fontWeight: 650,
                          boxShadow: "none",
                        }}
                      >
                        Check in
                      </Button>
                    )}
                  </Box>
                </Box>
              </Box>
            );
          })}
        </Stack>
      )}
    </Card>
  );
}
