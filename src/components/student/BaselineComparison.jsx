
import { Box, Card, Typography, Chip } from "@mui/material";
import {
  ArrowDown, ArrowRight, ArrowUp,
  Monitor, CalendarCheck, ClipboardList
} from "lucide-react";

const metrics = [
  {
    key: "lmsDaysPerWeek",
    label: "LMS activity",
    unit: "days / week",
    icon: Monitor,
    color: "#2563EB",
    bg: "#EFF6FF"
  },
  {
    key: "attendancePerWeek",
    label: "Attendance",
    unit: "classes / week",
    icon: CalendarCheck,
    color: "#0F766E",
    bg: "#F0FDFA"
  },
  {
    key: "assessmentsPerMonth",
    label: "Assessments",
    unit: "items / month",
    icon: ClipboardList,
    color: "#7C3AED",
    bg: "#F5F3FF"
  },
];

export default function BaselineComparison({ baseline, current }) {
  return (
    <Box>
      <Box sx={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "baseline",
        flexWrap: "wrap",
        gap: 1,
        mb: 1.5
      }}>
        <Typography sx={{ fontSize: 17, fontWeight: 750 }}>
          Compared with this student's baseline
        </Typography>

        <Typography sx={{ fontSize: 12, color: "text.secondary" }}>
          Personal baseline established over {baseline.establishedWeeks} weeks
        </Typography>
      </Box>

      <Box sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "1fr",
          sm: "repeat(3, minmax(0, 1fr))"
        },
        gap: 1.5
      }}>
        {metrics.map((metric) => {
          const before = baseline[metric.key];
          const after = current[metric.key];
          const changed = after < before;
          const improved = after > before;
          const Direction = changed
            ? ArrowDown
            : improved
              ? ArrowUp
              : ArrowRight;

          const MetricIcon = metric.icon;

          const statusColor = changed
            ? "#DC2626"
            : improved
              ? "#16A34A"
              : "#64748B";

          return (
            <Card
              key={metric.key}
              className="dashboard-card"
              sx={{
                p: 2,
                minWidth: 0,
                borderTop: `3px solid ${metric.color}`
              }}
            >
              <Box sx={{
                display: "flex",
                alignItems: "center",
                gap: 1.2,
                mb: 2
              }}>
                <Box sx={{
                  width: 36,
                  height: 36,
                  borderRadius: "10px",
                  bgcolor: metric.bg,
                  color: metric.color,
                  display: "grid",
                  placeItems: "center",
                  flexShrink: 0
                }}>
                  <MetricIcon size={19} />
                </Box>

                <Typography sx={{
                  fontSize: 14,
                  fontWeight: 700
                }}>
                  {metric.label}
                </Typography>
              </Box>

              <Box sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 1,
                mb: 1.8
              }}>
                <Box sx={{ flex: 1 }}>
                  <Typography sx={{
                    fontSize: 28,
                    fontWeight: 800,
                    lineHeight: 1.2
                  }}>
                    {before}
                  </Typography>

                  <Typography sx={{
                    fontSize: 10,
                    color: "text.secondary",
                    mt: 0.5
                  }}>
                    PERSONAL BASELINE
                  </Typography>
                </Box>

                <Box sx={{
                  display: "grid",
                  placeItems: "center",
                  width: 30,
                  height: 30,
                  borderRadius: "50%",
                  bgcolor: "#F1F5F9",
                  flexShrink: 0
                }}>
                  <Direction size={17} color={statusColor} />
                </Box>

                <Box sx={{ flex: 1, textAlign: "right" }}>
                  <Typography sx={{
                    fontSize: 28,
                    fontWeight: 800,
                    color: statusColor,
                    lineHeight: 1.2
                  }}>
                    {after}
                  </Typography>

                  <Typography sx={{
                    fontSize: 10,
                    color: "text.secondary",
                    mt: 0.5
                  }}>
                    CURRENT
                  </Typography>
                </Box>
              </Box>

              <Box sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 1,
                pt: 1.3,
                borderTop: "1px solid #E2E8F0"
              }}>
                <Typography sx={{
                  fontSize: 11,
                  color: "text.secondary"
                }}>
                  {metric.unit}
                </Typography>

                <Chip
                  size="small"
                  label={
                    changed
                      ? "Below baseline"
                      : improved
                        ? "Above baseline"
                        : "Stable"
                  }
                  sx={{
                    fontSize: 10,
                    fontWeight: 600,
                    color: statusColor,
                    bgcolor: changed
                      ? "#FEF2F2"
                      : improved
                        ? "#F0FDF4"
                        : "#F1F5F9"
                  }}
                />
              </Box>
            </Card>
          );
        })}
      </Box>
    </Box>
  );
}
