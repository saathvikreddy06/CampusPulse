
import { useMemo, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import {
  Box, Button, Card, Chip, FormControl, InputLabel,
  MenuItem, Select, Stack, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, TextField,
  Typography, InputAdornment, IconButton, Tooltip
} from "@mui/material";
import {
  Users, AlertTriangle, Clock, ShieldCheck,
  Activity, ExternalLink, Eye, RotateCcw, Search, Send
} from "lucide-react";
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

  const updateParam = (key, value) =>
    setParams((current) => {
      const next = new URLSearchParams(current);
      if (!value || value === "all") next.delete(key);
      else next.set(key, value);
      return next;
    });

  const scored = useMemo(() => state.students.map((student) => {
    const result = calculateScore(student.signals);
    const task =
      state.tasks.find((entry) => entry.studentId === student.id && !entry.closedAt) ??
      state.tasks.find((entry) => entry.studentId === student.id);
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
      if (a.result.alertEligible !== b.result.alertEligible)
        return a.result.alertEligible ? -1 : 1;

      if (a.result.alertEligible && b.result.alertEligible)
        return b.result.score - a.result.score;

      if (sort === "score-asc") return a.result.score - b.result.score;
      if (sort === "name") return a.student.name.localeCompare(b.student.name);

      return b.result.score - a.result.score;
    });
  }, [scored, query, level, status, sort]);

  const clearFilters = () => setParams({});

  const metrics = [
    ["Monitored students", state.students.length, "#2563EB", "#EFF6FF", Users],
    ["RED alerts", counts.red, "#DC2626", "#FEF2F2", AlertTriangle],
    ["YELLOW watch", counts.yellow, "#CA8A04", "#FEFCE8", Activity],
    ["GREEN normal", counts.green, "#16A34A", "#F0FDF4", ShieldCheck],
    ["Overdue / due soon", counts.overdue + counts.dueSoon, "#B45309", "#FFF7ED", Clock],
  ];

  const columns = [
    ["Student", 170],
    ["Department / year", 145],
    ["Drift", 90],
    ["Action level", 130],
    ["Triggering signals", 240],
    ["Last activity", 110],
    ["48-hour SLA", 140],
    ["Follow-up", 115],
    ["Actions", 120],
  ];

  return (
    <Box sx={{ width: "100%", minWidth: 0 }}>

      {/* Page heading */}
      <Box sx={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: 2,
        mb: 3
      }}>
        <Box>
          <Typography variant="h4" sx={{
            fontSize: { xs: 24, md: 30 },
            fontWeight: 750,
            letterSpacing: "-0.8px"
          }}>
            Advisor Priority Queue
          </Typography>

          <Typography sx={{
            color: "text.secondary",
            fontSize: 13,
            mt: 0.8
          }}>
            {state.students.length} monitored students · {counts.red} genuine RED check-in alerts after the 2-Signal Rule.
          </Typography>
        </Box>

        <Button
          variant="outlined"
          startIcon={<RotateCcw size={16} />}
          onClick={() => navigate("/simulator")}
        >
          Run event simulation
        </Button>
      </Box>

      {/* Summary cards */}
      <Box sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "repeat(2, minmax(0, 1fr))",
          sm: "repeat(3, minmax(0, 1fr))",
          lg: "repeat(5, minmax(0, 1fr))"
        },
        gap: 1.5,
        mb: 3
      }}>
        {metrics.map(([title, value, color, bg, Icon]) => (
          <Card
            key={title}
            className="dashboard-card"
            sx={{
              p: 2,
              minWidth: 0,
              borderTop: `3px solid ${color}`
            }}
          >
            <Box sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              gap: 1
            }}>
              <Typography sx={{
                fontSize: 12,
                fontWeight: 600,
                color: "text.secondary",
                lineHeight: 1.5
              }}>
                {title}
              </Typography>

              <Box sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 34,
                height: 34,
                flexShrink: 0,
                borderRadius: "10px",
                bgcolor: bg,
                color
              }}>
                <Icon size={18} />
              </Box>
            </Box>

            <Typography sx={{
              fontSize: 30,
              fontWeight: 800,
              color,
              mt: 0.8,
              lineHeight: 1.2
            }}>
              {value}
            </Typography>
          </Card>
        ))}
      </Box>

      {/* Student queue */}
      <Card sx={{ p: { xs: 1.5, md: 2.5 }, minWidth: 0 }}>

        <Typography sx={{
          fontSize: 17,
          fontWeight: 700,
          mb: 0.5
        }}>
          Student queue
        </Typography>

        <Typography sx={{
          fontSize: 12,
          color: "text.secondary",
          mb: 2
        }}>
          Review student risk levels and manage advisor follow-ups.
        </Typography>

        {/* Filters */}
        <Box sx={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: 1.5,
          mb: 2.5
        }}>
          <TextField
            size="small"
            placeholder="Search name or ID"
            value={query}
            onChange={(event) => updateParam("query", event.target.value)}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <Search size={17} color="#64748B" />
                  </InputAdornment>
                )
              }
            }}
            sx={{ flex: "2 1 220px", minWidth: 0 }}
          />

          <FormControl size="small" sx={{ flex: "1 1 150px" }}>
            <InputLabel>Action level</InputLabel>
            <Select
              label="Action level"
              value={level}
              onChange={(event) => updateParam("level", event.target.value)}
            >
              <MenuItem value="all">All levels</MenuItem>
              <MenuItem value="RED">RED · Check-In</MenuItem>
              <MenuItem value="YELLOW">YELLOW · Watch</MenuItem>
              <MenuItem value="GREEN">GREEN · Normal</MenuItem>
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ flex: "1 1 165px" }}>
            <InputLabel>Follow-up status</InputLabel>
            <Select
              label="Follow-up status"
              value={status}
              onChange={(event) => updateParam("status", event.target.value)}
            >
              <MenuItem value="all">All follow-ups</MenuItem>
              <MenuItem value="pending">Pending</MenuItem>
              <MenuItem value="active">In progress</MenuItem>
              <MenuItem value="due-soon">Due soon</MenuItem>
              <MenuItem value="overdue">Overdue</MenuItem>
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ flex: "1 1 155px" }}>
            <InputLabel>Sort by</InputLabel>
            <Select
              label="Sort by"
              value={sort}
              onChange={(event) => updateParam("sort", event.target.value)}
            >
              <MenuItem value="score-desc">Score: high to low</MenuItem>
              <MenuItem value="score-asc">Score: low to high</MenuItem>
              <MenuItem value="name">Student name</MenuItem>
            </Select>
          </FormControl>

          <Button
            size="small"
            color="inherit"
            startIcon={<RotateCcw size={14} />}
            onClick={clearFilters}
          >
            Clear
          </Button>
        </Box>

        {/* Table information */}
        <Box sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 1,
          mb: 1.5
        }}>
          <Typography sx={{ fontSize: 12, color: "text.secondary" }}>
            Showing {rows.length} of {state.students.length} students
          </Typography>

          <Stack direction="row" sx={{ gap: 1, flexWrap: "wrap" }}>
            <Chip
              size="small"
              label="RED alerts first"
              sx={{ bgcolor: "#FEF2F2", color: "#B91C1C", fontSize: 11 }}
            />
            <Chip
              size="small"
              label="48-hour SLA"
              sx={{ bgcolor: "#EFF6FF", color: "#1D4ED8", fontSize: 11 }}
            />
          </Stack>
        </Box>

        {/* Student table */}
        <TableContainer sx={{
          width: "100%",
          maxHeight: "calc(100vh - 390px)",
          minHeight: 330,
          overflow: "auto",
          border: "1px solid #E2E8F0",
          borderRadius: "10px"
        }}>
          <Table stickyHeader size="small" sx={{
            minWidth: 1260,
            tableLayout: "fixed",
            "& .MuiTableCell-root": {
              px: 1.5,
              py: 1.6,
              borderColor: "#E2E8F0",
              verticalAlign: "middle"
            }
          }}>
            <TableHead>
              <TableRow>
                {columns.map(([column, width]) => (
                  <TableCell key={column} sx={{
                    width,
                    bgcolor: "#F1F5F9",
                    color: "#475569",
                    fontSize: 10.5,
                    fontWeight: 800,
                    letterSpacing: "0.3px",
                    whiteSpace: "nowrap"
                  }}>
                    {column.toUpperCase()}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {rows.map(({ student, result, task }) => (
                <TableRow
                  hover
                  key={student.id}
                  sx={{
                    bgcolor: result.alertEligible ? "#FFFBFB" : "#FFFFFF",
                    "&:hover": {
                      bgcolor: "#F8FAFC !important"
                    }
                  }}
                >
                  <TableCell>
                    <Typography sx={{ fontSize: 13, fontWeight: 700 }}>
                      {student.name}
                    </Typography>
                    <Typography sx={{ fontSize: 11, color: "text.secondary", mt: 0.3 }}>
                      {student.id}
                    </Typography>
                  </TableCell>

                  <TableCell>
                    <Typography sx={{ fontSize: 12, overflowWrap: "anywhere" }}>
                      {student.department}
                    </Typography>
                    <Typography sx={{ fontSize: 11, color: "text.secondary" }}>
                      {student.year}
                    </Typography>
                  </TableCell>

                  <TableCell>
                    <Typography sx={{
                      fontSize: 20,
                      fontWeight: 800,
                      whiteSpace: "nowrap",
                      color: result.actionLevel === "RED"
                        ? "error.main"
                        : result.actionLevel === "YELLOW"
                          ? "warning.dark"
                          : "success.dark"
                    }}>
                      {result.score}
                      <Typography component="span" sx={{
                        fontSize: 10,
                        fontWeight: 400,
                        color: "text.secondary"
                      }}>
                        {" / 100"}
                      </Typography>
                    </Typography>
                  </TableCell>

                  <TableCell>
                    <RiskBadge result={result} compact />
                  </TableCell>

                  <TableCell>
                    <Box sx={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: 0.6,
                      width: "100%",
                      minWidth: 0
                    }}>
                      {result.qualifyingSignals.length ? (
                        result.qualifyingSignals.map((signal) => (
                          <Chip
                            key={signal.key}
                            size="small"
                            label={`+${signal.points} ${signal.shortLabel}`}
                            sx={{
                              maxWidth: "100%",
                              height: "auto",
                              minHeight: 24,
                              fontSize: 10,
                              bgcolor: "#F1F5F9",
                              color: "#334155",
                              "& .MuiChip-label": {
                                whiteSpace: "normal",
                                overflowWrap: "anywhere",
                                py: 0.4
                              }
                            }}
                          />
                        ))
                      ) : (
                        <Typography sx={{ fontSize: 11, color: "text.secondary" }}>
                          No active signals
                        </Typography>
                      )}
                    </Box>
                  </TableCell>

                  <TableCell>
                    <Typography sx={{ fontSize: 11, whiteSpace: "nowrap" }}>
                      {new Date(student.lastActivityAt).toLocaleDateString()}
                    </Typography>
                  </TableCell>

                  <TableCell>
                    {task ? (
                      <SLATimer task={task} compact />
                    ) : (
                      <Typography sx={{ fontSize: 12, color: "text.secondary" }}>
                        —
                      </Typography>
                    )}
                  </TableCell>

                  <TableCell>
                    <Typography sx={{
                      fontSize: 11,
                      fontWeight: task?.closedAt ? 700 : 500,
                      color: task?.closedAt ? "success.main" : "text.secondary",
                      textTransform: "capitalize"
                    }}>
                      {task?.closedAt
                        ? "Closed"
                        : task
                          ? task.status === "pending"
                            ? "Pending"
                            : task.status.replaceAll("-", " ")
                          : result.actionLevel === "YELLOW"
                            ? "Monitoring"
                            : "No task"}
                    </Typography>
                  </TableCell>

                  <TableCell>
                    <Stack direction="row" sx={{ gap: 0.4 }}>
                      <Tooltip title="View timeline">
                        <IconButton
                          size="small"
                          aria-label="View timeline"
                          sx={{ color: "#2563EB", bgcolor: "#EFF6FF" }}
                          onClick={() => navigate(`/students/${student.id}`)}
                        >
                          <ExternalLink size={15} />
                        </IconButton>
                      </Tooltip>

                      <Tooltip title="View signals">
                        <IconButton
                          size="small"
                          aria-label="View signals"
                          sx={{ color: "#475569", bgcolor: "#F1F5F9" }}
                          onClick={() => navigate(`/students/${student.id}#signals`)}
                        >
                          <Eye size={15} />
                        </IconButton>
                      </Tooltip>

                      {task && !task.closedAt && (
                        <Tooltip title="Send check-in">
                          <IconButton
                            size="small"
                            aria-label="Send check-in"
                            sx={{ color: "#0F766E", bgcolor: "#CCFBF1" }}
                            onClick={() => setCheckIn({ student, task })}
                          >
                            <Send size={14} />
                          </IconButton>
                        </Tooltip>
                      )}
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {rows.length === 0 && (
            <Box sx={{ py: 5, textAlign: "center" }}>
              <Search size={26} color="#94A3B8" />
              <Typography sx={{ fontWeight: 700, mt: 1 }}>
                No students match these filters
              </Typography>
              <Typography sx={{ color: "text.secondary", fontSize: 12, mt: 0.5 }}>
                Clear the search and filters to return to all {state.students.length} students.
              </Typography>
              <Button size="small" onClick={clearFilters} sx={{ mt: 1 }}>
                Clear filters
              </Button>
            </Box>
          )}
        </TableContainer>

        {/* Scoring rule information */}
        <Box sx={{
          display: "flex",
          alignItems: "flex-start",
          gap: 1.2,
          mt: 2,
          p: 1.5,
          bgcolor: "#EFF6FF",
          borderRadius: "8px",
          border: "1px solid #DBEAFE"
        }}>
          <ShieldCheck size={19} color="#2563EB" style={{ flexShrink: 0 }} />

          <Box>
            <Typography sx={{ fontSize: 12, fontWeight: 700, color: "#1D4ED8" }}>
              Understanding the 2-Signal Rule
            </Typography>
            <Typography sx={{ fontSize: 11, color: "#475569", mt: 0.4, lineHeight: 1.6 }}>
              The 2-Signal Rule counts distinct signal types in a rolling 14-day window.
              Repeated events of one type do not add points twice.
            </Typography>
          </Box>
        </Box>
      </Card>

      <CheckInDialog
        open={Boolean(checkIn)}
        student={checkIn?.student}
        task={checkIn?.task}
        onClose={() => setCheckIn(null)}
      />
    </Box>
  );
}

export default PriorityQueue;
