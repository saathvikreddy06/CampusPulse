import { useEffect, useState } from "react";
import { Box, Typography } from "@mui/material";
import { Clock3 } from "lucide-react";
import { getSlaState } from "../../utils/dateUtils";

export default function SLATimer({ task, compact = false }) {
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setTick((n) => n + 1), 30000);
    return () => window.clearInterval(id);
  }, []);
  const status = getSlaState(task);
  const color = status.overdue ? "#B91C1C" : status.dueSoon ? "#B45309" : "#475569";
  return <Box display="flex" alignItems="center" gap={0.6} sx={{ color, whiteSpace: "nowrap" }}>
    <Clock3 size={14} />
    <Typography fontSize={compact ? 11 : 12} fontWeight={status.overdue || status.dueSoon ? 700 : 600}>{status.label}</Typography>
  </Box>;
}
