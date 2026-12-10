import { Box, Card, Typography } from "@mui/material";
import { ArrowDown, ArrowRight, ArrowUp } from "lucide-react";

const metrics = [
  { key: "lmsDaysPerWeek", label: "LMS activity", unit: "days / week" },
  { key: "attendancePerWeek", label: "Attendance", unit: "classes / week" },
  { key: "assessmentsPerMonth", label: "Assessments", unit: "items / month" },
];

export default function BaselineComparison({ baseline, current }) {
  return <Box>
    <Box display="flex" justifyContent="space-between" alignItems="baseline" flexWrap="wrap" gap={0.5} mb={1}>
      <Typography fontSize={15} fontWeight={750}>Compared with this student's baseline</Typography>
      <Typography fontSize={10.5} color="text.secondary">Personal baseline established over {baseline.establishedWeeks} weeks</Typography>
    </Box>
    <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(3,1fr)" }, gap: 1.2 }}>
      {metrics.map((metric) => {
        const before = baseline[metric.key]; const after = current[metric.key];
        const changed = after < before; const Icon = changed ? ArrowDown : after > before ? ArrowUp : ArrowRight;
        return <Card key={metric.key} sx={{ p: 1.7, boxShadow: "none" }}>
          <Typography fontSize={11} color="text.secondary" fontWeight={650}>{metric.label}</Typography>
          <Box display="flex" alignItems="center" gap={1} mt={0.8}>
            <Box><Typography fontSize={18} fontWeight={800}>{before}</Typography><Typography fontSize={9.5} color="text.secondary">PERSONAL BASELINE</Typography></Box>
            <Icon size={17} color={changed ? "#DC2626" : "#16A34A"} />
            <Box><Typography fontSize={18} fontWeight={800} color={changed ? "#B91C1C" : "#166534"}>{after}</Typography><Typography fontSize={9.5} color="text.secondary">CURRENT · {metric.unit}</Typography></Box>
          </Box>
        </Card>;
      })}
    </Box>
  </Box>;
}
