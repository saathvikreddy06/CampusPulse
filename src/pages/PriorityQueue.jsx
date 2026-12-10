import { useMemo, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Box, Button, Card, Chip, FormControl, InputLabel, MenuItem, Select, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography } from "@mui/material";
import { ArrowDownWideNarrow, ArrowUpWideNarrow, ExternalLink, Eye, RotateCcw, Search, Send } from "lucide-react";
import { useAppState } from "../context/useAppState";
import { calculateScore } from "../utils/scoring";
import RiskBadge from "../components/priority/RiskBadge";
import SLATimer from "../components/priority/SLATimer";
import { getSlaState } from "../utils/dateUtils";
import CheckInDialog from "../components/intervention/CheckInDialog";

function PriorityQueue() {
  const { state } = useAppState();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [checkIn, setCheckIn] = useState(null);
  const query = params.get("query") ?? "";
  const level = params.get("level") ?? "all";
  const status = params.get("status") ?? "all";
  const sort = params.get("sort") ?? "score-desc";
  const updateParam = (key, value) => setParams((current) => { const next = new URLSearchParams(current); if (!value || value === "all") next.delete(key); else next.set(key, value); return next; });
  const scored = useMemo(() => state.students.map((student) => {
    const result = calculateScore(student.signals);
    const task = state.tasks.find((entry) => entry.studentId === student.id && !entry.closedAt) ?? state.tasks.find((entry) => entry.studentId === student.id);
    return { student, result, task };
  }), [state]);
  const counts = useMemo(() => ({
    red: scored.filter(({ result }) => result.alertEligible).length,
    yellow: scored.filter(({ result }) => result.actionLevel === "YELLOW").length,
    green: scored.filter(({ result }) => result.actionLevel === "GREEN").length,
    overdue: state.tasks.filter((task) => !task.closedAt && getSlaState(task).overdue).length,
    dueSoon: state.tasks.filter((task) => !task.closedAt && getSlaState(task).dueSoon).length,
  }), [scored, state.tasks]);
  const rows = useMemo(() => {
    const filtered = scored.filter(({ student, result, task }) => {
      const q = query.trim().toLowerCase();
      if (q && !`${student.name} ${student.id}`.toLowerCase().includes(q)) return false;
      if (level === "RED" && !result.alertEligible) return false;
      if (level === "YELLOW" && result.actionLevel !== "YELLOW") return false;
      if (level === "GREEN" && result.actionLevel !== "GREEN") return false;
      if (status === "pending" && (!task || task.closedAt || task.sentAt)) return false;
      if (status === "active" && (!task || task.closedAt || (!task.sentAt && !task.responseAt))) return false;
      if (status === "overdue" && (!task || task.closedAt || !getSlaState(task).overdue)) return false;
      if (status === "due-soon" && (!task || task.closedAt || !getSlaState(task).dueSoon)) return false;
      return true;
    });
      return filtered.sort((a, b) => {
      if (a.result.alertEligible !== b.result.alertEligible) return a.result.alertEligible ? -1 : 1;
        if (a.result.alertEligible && b.result.alertEligible) return b.result.score - a.result.score;
      if (sort === "score-asc") return a.result.score - b.result.score;
      if (sort === "name") return a.student.name.localeCompare(b.student.name);
      return b.result.score - a.result.score;
    });
  }, [scored, query, level, status, sort]);
  const clearFilters = () => setParams({});
  const metrics = [
    ["Monitored", state.students.length, "#2563EB", "#EFF6FF"],
    ["RED alerts", counts.red, "#DC2626", "#FEF2F2"],
    ["YELLOW watch", counts.yellow, "#CA8A04", "#FEFCE8"],
    ["GREEN normal", counts.green, "#16A34A", "#F0FDF4"],
    ["Overdue / due soon", counts.overdue + counts.dueSoon, "#B45309", "#FFF7ED"],
  ];
  return <Box>
    <Box display="flex" justifyContent="space-between" alignItems={{ xs: "flex-start", md: "center" }} flexWrap="wrap" gap={1.5} mb={2.5}>
      <Box><Typography variant="h4" fontSize={{ xs: 25, md: 30 }} fontWeight={750}>Advisor Priority Queue</Typography><Typography color="text.secondary" fontSize={13} mt={0.5}>40 monitored students · 3 genuine RED check-in alerts after the 2-Signal Rule.</Typography></Box>
      <Button variant="outlined" startIcon={<RotateCcw size={15} />} onClick={() => navigate("/simulator")}>Run event simulation</Button>
    </Box>
    <Box sx={{ display: "grid", gridTemplateColumns: { xs: "repeat(2,1fr)", sm: "repeat(3,1fr)", xl: "repeat(5,1fr)" }, gap: 1.2, mb: 2 }}>
      {metrics.map(([title, value, color, bg]) => <Card key={title} sx={{ p: 1.6, boxShadow: "none" }}><Typography fontSize={10.5} color="text.secondary">{title}</Typography><Typography fontSize={22} fontWeight={800} color={color} mt={0.25}>{value}</Typography><Box sx={{ mt: 0.6, width: 24, height: 3, borderRadius: 5, bgcolor: bg }} /></Card>)}
    </Box>
    <Card sx={{ p: { xs: 1.3, md: 2 } }}>
      <Stack direction={{ xs: "column", md: "row" }} gap={1.2} alignItems={{ md: "center" }} mb={1.7}>
        <TextField size="small" placeholder="Search name or ID" value={query} onChange={(event) => updateParam("query", event.target.value)} InputProps={{ startAdornment: <Search size={16} color="#64748B" style={{ marginRight: 8 }} /> }} sx={{ flex: 1, minWidth: 210 }} />
        <FormControl size="small" sx={{ minWidth: 165 }}><InputLabel>Action level</InputLabel><Select label="Action level" value={level} onChange={(event) => updateParam("level", event.target.value)}><MenuItem value="all">All levels</MenuItem><MenuItem value="RED">RED · Check-In</MenuItem><MenuItem value="YELLOW">YELLOW · Watch</MenuItem><MenuItem value="GREEN">GREEN · Normal</MenuItem></Select></FormControl>
        <FormControl size="small" sx={{ minWidth: 175 }}><InputLabel>Follow-up status</InputLabel><Select label="Follow-up status" value={status} onChange={(event) => updateParam("status", event.target.value)}><MenuItem value="all">All follow-ups</MenuItem><MenuItem value="pending">Pending</MenuItem><MenuItem value="active">In progress</MenuItem><MenuItem value="due-soon">Due soon</MenuItem><MenuItem value="overdue">Overdue</MenuItem></Select></FormControl>
        <FormControl size="small" sx={{ minWidth: 150 }}><InputLabel>Sort by</InputLabel><Select label="Sort by" value={sort} onChange={(event) => updateParam("sort", event.target.value)}><MenuItem value="score-desc">Score: high to low</MenuItem><MenuItem value="score-asc">Score: low to high</MenuItem><MenuItem value="name">Student name</MenuItem></Select></FormControl>
        <Button size="small" color="inherit" onClick={clearFilters}>Clear</Button>
      </Stack>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={0.9}>
        <Typography fontSize={12} color="text.secondary">Showing {rows.length} of {state.students.length} students</Typography>
        <Stack direction="row" gap={1} display={{ xs: "none", sm: "flex" }}><Chip size="small" label="RED first · Drift Score descending" icon={<ArrowDownWideNarrow size={13} />} sx={{ fontSize: 10 }} /><Chip size="small" label="48-hour task timestamps" icon={<ArrowUpWideNarrow size={13} />} sx={{ fontSize: 10 }} /></Stack>
      </Box>
      <TableContainer sx={{ maxHeight: "calc(100vh - 360px)", minHeight: 330, overflowX: "auto" }}>
        <Table stickyHeader size="small" sx={{ minWidth: 1160 }}>
          <TableHead><TableRow>{["Student", "Department / year", "Drift", "Action level", "Triggering signals", "Last activity", "48-hour SLA", "Follow-up", "Actions"].map((column) => <TableCell key={column} sx={{ fontSize: 10, fontWeight: 800, color: "#64748B", bgcolor: "#F8FAFC", whiteSpace: "nowrap" }}>{column.toUpperCase()}</TableCell>)}</TableRow></TableHead>
          <TableBody>{rows.map(({ student, result, task }) => {
            return <TableRow hover key={student.id}>
              <TableCell><Typography fontSize={12} fontWeight={750}>{student.name}</Typography><Typography fontSize={10} color="text.secondary">{student.id}</Typography></TableCell>
              <TableCell><Typography fontSize={11}>{student.department}</Typography><Typography fontSize={10} color="text.secondary">{student.year}</Typography></TableCell>
              <TableCell><Typography fontSize={16} fontWeight={800} color={result.actionLevel === "RED" ? "error.main" : "text.primary"}>{result.score}<Typography component="span" fontSize={9} color="text.secondary"> / 100</Typography></Typography></TableCell>
              <TableCell><RiskBadge result={result} compact /></TableCell>
              <TableCell sx={{ maxWidth: 190 }}><Stack direction="row" flexWrap="wrap" gap={0.45}>{result.qualifyingSignals.length ? result.qualifyingSignals.map((signal) => <Chip key={signal.key} size="small" label={`+${signal.points} ${signal.shortLabel}`} sx={{ height: 21, fontSize: 9.5, bgcolor: "#F8FAFC" }} />) : <Typography fontSize={10} color="text.secondary">No active signals</Typography>}</Stack></TableCell>
              <TableCell><Typography fontSize={10.5}>{new Date(student.lastActivityAt).toLocaleDateString()}</Typography></TableCell>
              <TableCell>{task ? <SLATimer task={task} compact /> : <Typography fontSize={10} color="text.secondary">—</Typography>}</TableCell>
              <TableCell><Typography fontSize={10.5} fontWeight={task?.closedAt ? 700 : 500} color={task?.closedAt ? "success.main" : "text.secondary"}>{task?.closedAt ? "Closed" : task ? (task.status === "pending" ? "Pending" : task.status.replaceAll("-", " ")) : result.actionLevel === "YELLOW" ? "Monitoring" : "No task"}</Typography></TableCell>
              <TableCell><Stack direction="row" gap={0.1}>
                <Button size="small" title="View timeline" sx={{ minWidth: 30, px: 0.5 }} onClick={() => navigate(`/students/${student.id}`)}><ExternalLink size={15} /></Button>
                <Button size="small" title="View signals" sx={{ minWidth: 30, px: 0.5 }} onClick={() => navigate(`/students/${student.id}#signals`)}><Eye size={15} /></Button>
                {task && !task.closedAt && <Button size="small" title="Send check-in" sx={{ minWidth: 30, px: 0.5 }} onClick={() => setCheckIn({ student, task })}><Send size={14} /></Button>}
              </Stack></TableCell>
            </TableRow>;
          })}</TableBody>
        </Table>
      </TableContainer>
      {rows.length === 0 && <Box py={4} textAlign="center"><Typography fontWeight={700}>No students match these filters</Typography><Typography color="text.secondary" fontSize={12}>Clear the search and filters to return to all 40 students.</Typography></Box>}
      <Box display="flex" alignItems="center" gap={0.7} mt={1.3}><Typography fontSize={10.5} color="text.secondary">The 2-Signal Rule counts distinct signal types in a rolling 14-day window. Repeated events of one type do not add points twice.</Typography></Box>
    </Card>
    <CheckInDialog open={Boolean(checkIn)} student={checkIn?.student} task={checkIn?.task} onClose={() => setCheckIn(null)} />
  </Box>;
}

export default PriorityQueue;
