import { Box, Card, Stack, Typography } from "@mui/material";
import { Activity, BellRing, CheckCircle2, Clock3, HeartHandshake, LockKeyhole } from "lucide-react";

const icons = { signal: Activity, alert: BellRing, due: Clock3, checkin: CheckCircle2, support: HeartHandshake, referral: LockKeyhole, closed: CheckCircle2 };
function timeAgo(value) {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 60000));
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  return `${Math.floor(hours / 24)} days ago`;
}

export default function ActivityFeed({ activity, students }) {
  const recent = activity.slice(0, 5);
  return <Card sx={{ p: 2.5, height: "100%" }}>
    <Typography fontWeight={750} fontSize={16}>Recent activity</Typography>
    <Typography color="text.secondary" fontSize={11} mt={0.3} mb={1.1}>Advisor workflow updates · demo data</Typography>
    <Stack spacing={0}>
      {recent.map((item) => {
        const Icon = icons[item.type] ?? Activity;
        const student = students.find((entry) => entry.id === item.studentId);
        return <Box key={item.id} display="flex" gap={1.2} py={1.05} sx={{ borderTop: "1px solid #F1F5F9" }}>
          <Box sx={{ width: 30, height: 30, borderRadius: 2, display: "grid", placeItems: "center", bgcolor: item.type === "alert" || item.type === "due" ? "#FEF2F2" : "#F1F5F9", color: item.type === "alert" || item.type === "due" ? "#DC2626" : "#475569", flexShrink: 0 }}><Icon size={15} /></Box>
          <Box minWidth={0} flex={1}><Typography fontSize={11.5} fontWeight={700}>{student?.name ?? "CampusPulse"}</Typography><Typography fontSize={11} color="text.secondary" lineHeight={1.4}>{item.message}</Typography></Box>
          <Typography fontSize={9.5} color="text.secondary" whiteSpace="nowrap">{timeAgo(item.at)}</Typography>
        </Box>;
      })}
    </Stack>
  </Card>;
}
