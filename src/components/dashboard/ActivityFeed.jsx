import { Box, Card, Chip, Stack, Typography } from "@mui/material";
import {
  Activity,
  BellRing,
  CheckCircle2,
  Clock3,
  HeartHandshake,
  ShieldCheck,
} from "lucide-react";
import { Link } from "react-router-dom";

const activityStyles = {
  signal: { label: "Signal update", Icon: Activity, color: "#1D4ED8", tint: "#EFF6FF" },
  alert: { label: "Priority alert", Icon: BellRing, color: "#B91C1C", tint: "#FEF2F2" },
  due: { label: "SLA follow-up", Icon: Clock3, color: "#B45309", tint: "#FFFBEB" },
  checkin: { label: "Check-in", Icon: CheckCircle2, color: "#0F766E", tint: "#F0FDFA" },
  support: { label: "Advisor support", Icon: HeartHandshake, color: "#6D28D9", tint: "#F5F3FF" },
  referral: { label: "Referral update", Icon: ShieldCheck, color: "#0F766E", tint: "#F0FDFA" },
  closed: { label: "Case closed", Icon: CheckCircle2, color: "#15803D", tint: "#F0FDF4" },
};

function timeAgo(value) {
  const timestamp = new Date(value).getTime();
  if (!Number.isFinite(timestamp)) return "Time unavailable";
  const difference = Math.max(0, Date.now() - timestamp);
  if (difference < 45000) return "Just now";
  const units = [
    ["day", 86400000],
    ["hour", 3600000],
    ["minute", 60000],
  ];
  for (const [unit, size] of units) {
    const amount = Math.floor(difference / size);
    if (amount >= 1) {
      const formatter = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
      return formatter.format(-amount, unit);
    }
  }
  return "Just now";
}

export default function ActivityFeed({ activity = [], students = [] }) {
  const recent = Array.isArray(activity) ? activity.slice(0, 5) : [];

  return (
    <Card sx={{ p: { xs: 1.75, sm: 2.25 }, borderRadius: 3, minWidth: 0 }}>
      <Box sx={{ mb: 1.5 }}>
        <Typography fontWeight={780} fontSize={16}>Recent Activity</Typography>
        <Typography color="text.secondary" fontSize={11.5} mt={0.35}>
          Latest advisor workflow updates
        </Typography>
      </Box>

      {recent.length === 0 ? (
        <Box sx={{ minHeight: 220, display: "grid", placeItems: "center", textAlign: "center", border: "1px dashed #CBD5E1", borderRadius: 2.5, bgcolor: "#FAFCFF", px: 2 }}>
          <Box>
            <Activity size={24} color="#94A3B8" />
            <Typography fontSize={13} fontWeight={700} color="#334155" mt={1}>No recent activity</Typography>
            <Typography fontSize={11.5} color="text.secondary" mt={0.35}>
              Advisor and simulator updates will appear here.
            </Typography>
          </Box>
        </Box>
      ) : (
        <Stack spacing={0}>
          {recent.map((item, index) => {
            const student = students.find((entry) => entry.id === item.studentId);
            const meta = activityStyles[item.type] ?? { label: "Workspace update", Icon: Activity, color: "#475569", tint: "#F1F5F9" };
            const Icon = meta.Icon;

            return (
              <Box
                key={item.id}
                component={student ? Link : "article"}
                to={student ? "/students/" + student.id : undefined}
                sx={{
                  display: "flex",
                  gap: 1.25,
                  py: 1.2,
                  px: 0.45,
                  borderTop: index === 0 ? "none" : "1px solid #F1F5F9",
                  color: "inherit",
                  textDecoration: "none",
                  borderRadius: 1.5,
                  minWidth: 0,
                  transition: "background-color 150ms ease",
                  "&:hover": student ? { bgcolor: "#F8FAFC" } : undefined,
                  "&:focus-visible": { outline: "3px solid #93C5FD", outlineOffset: 1 },
                }}
              >
                <Box sx={{ width: 34, position: "relative", display: "flex", justifyContent: "center", flexShrink: 0 }}>
                  {index < recent.length - 1 && (
                    <Box sx={{ position: "absolute", top: 34, bottom: -14, left: "50%", borderLeft: "1px solid #E2E8F0", zIndex: 0 }} />
                  )}
                  <Box sx={{ width: 30, height: 30, zIndex: 1, display: "grid", placeItems: "center", borderRadius: 2, bgcolor: meta.tint, color: meta.color }}>
                    <Icon size={15} strokeWidth={2.1} />
                  </Box>
                </Box>

                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 0.75, flexWrap: "wrap" }}>
                    <Typography fontSize={12.5} fontWeight={750} sx={{ overflowWrap: "anywhere" }}>
                      {student?.name ?? "CampusPulse"}
                    </Typography>
                    <Chip
                      size="small"
                      label={meta.label}
                      sx={{ height: 21, bgcolor: meta.tint, color: meta.color, fontSize: 9.5, fontWeight: 750 }}
                    />
                  </Box>
                  <Typography fontSize={11.5} color="text.secondary" lineHeight={1.45} sx={{ mt: 0.35, overflowWrap: "anywhere" }}>
                    {item.message}
                  </Typography>
                  <Typography fontSize={10.5} color="#64748B" mt={0.65}>
                    {timeAgo(item.at)}
                  </Typography>
                </Box>
              </Box>
            );
          })}
        </Stack>
      )}
    </Card>
  );
}
