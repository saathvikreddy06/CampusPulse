import { Box, Button, Card, Divider, Stack, Typography } from "@mui/material";
import { ArrowRight, ExternalLink } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { calculateScore } from "../../utils/scoring";
import RiskBadge from "../priority/RiskBadge";
import SLATimer from "../priority/SLATimer";

export default function PriorityQueuePreview({ students, tasks, onCheckIn }) {
  const navigate = useNavigate();
  const rows = students.map((student) => ({ student, result: calculateScore(student.signals) }))
    .filter((entry) => entry.result.alertEligible).sort((a, b) => b.result.score - a.result.score).slice(0, 4);
  return <Card sx={{ p: 2.5, height: "100%" }}>
    <Box display="flex" justifyContent="space-between" alignItems="center" gap={1} mb={1.3}>
      <Box><Typography fontWeight={750} fontSize={16}>Priority queue</Typography><Typography color="text.secondary" fontSize={11} mt={0.3}>Highest Drift Score · 48-hour check-ins</Typography></Box>
      <Button size="small" endIcon={<ArrowRight size={15} />} onClick={() => navigate("/priority")}>View all</Button>
    </Box>
    {rows.length === 0 ? <Box py={3} textAlign="center"><Typography color="text.secondary" fontSize={13}>No RED check-ins are open.</Typography></Box> : rows.map(({ student, result }, index) => {
      const task = tasks.find((entry) => entry.studentId === student.id && !entry.closedAt);
      return <Box key={student.id}>
        {index > 0 && <Divider sx={{ my: 1.25 }} />}
        <Box display="flex" justifyContent="space-between" alignItems="flex-start" gap={1.5}>
          <Box minWidth={0}>
            <Typography fontWeight={700} fontSize={13} noWrap>{student.name}</Typography>
            <Typography color="text.secondary" fontSize={10.5}>{student.id} · {student.department}</Typography>
            <Typography color="text.secondary" fontSize={10.5} mt={0.55} noWrap>{result.qualifyingSignals.map((signal) => signal.shortLabel).join(" · ")}</Typography>
          </Box>
          <Box textAlign="right" flexShrink={0}><Typography fontSize={19} fontWeight={800} lineHeight={1}>{result.score}</Typography><Typography fontSize={9.5} color="text.secondary">DRIFT</Typography></Box>
        </Box>
        <Box display="flex" alignItems="center" justifyContent="space-between" gap={1} mt={1}>
          <Stack direction="row" gap={1} alignItems="center"><RiskBadge result={result} compact />{task && <SLATimer task={task} compact />}</Stack>
          <Stack direction="row" gap={0.25}>
            <Button size="small" sx={{ minWidth: 0, px: 0.8 }} startIcon={<ExternalLink size={13} />} onClick={() => navigate(`/students/${student.id}`)}>Details</Button>
            {task && <Button size="small" sx={{ minWidth: 0, px: 0.8 }} onClick={() => onCheckIn(student, task)}>Check in</Button>}
          </Stack>
        </Box>
      </Box>;
    })}
  </Card>;
}
