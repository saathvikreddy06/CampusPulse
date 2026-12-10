
import {
  AppBar,
  Toolbar,
  Box,
  Typography,
  IconButton,
  Avatar,
  Badge,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  Menu,
  MenuItem,
  TextField,
} from "@mui/material";

import {
  Bell,
  Search,
  Menu as MenuIcon,
  RotateCcw,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppState } from "../../context/useAppState";
import { getSlaState } from "../../utils/dateUtils";

function Topbar({ onMenu = () => {} }) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [notificationAnchor, setNotificationAnchor] = useState(null);
  const navigate = useNavigate();
  const { state, dispatch, notify } = useAppState();
  const dueCount = state.tasks.filter((task) => !task.closedAt && (getSlaState(task).overdue || getSlaState(task).dueSoon)).length;
  const submitSearch = (event) => { event.preventDefault(); navigate(`/priority?query=${encodeURIComponent(query)}`); setSearchOpen(false); };
  const resetDemo = () => { dispatch({ type: "RESET" }); notify("Demo data restored to the original 40-student scenario."); };
  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        backgroundColor: "#FFFFFF",
        color: "#0F172A",
        borderBottom: "1px solid #E2E8F0",
      }}
    >
      <Toolbar
        sx={{
          minHeight: "70px !important",
          justifyContent: "space-between",
        }}
      >
        <Box>
          <Typography fontSize={12} color="text.secondary">
            Advisor Workspace
          </Typography>

          <Typography fontWeight={700} fontSize={18}>
            Welcome back, Advisor
          </Typography>
        </Box>

        <Box display="flex" alignItems="center" gap={2}>
          <IconButton onClick={onMenu} sx={{ display: { xs: "inline-flex", md: "none" }, color: "#475569" }} aria-label="Open navigation"><MenuIcon size={20} /></IconButton>
          <Button size="small" color="inherit" startIcon={<RotateCcw size={14} />} onClick={resetDemo} sx={{ display: { xs: "none", sm: "inline-flex" }, whiteSpace: "nowrap" }}>Reset demo</Button>
          <IconButton
            onClick={() => setSearchOpen(true)}
            aria-label="Search students"
            sx={{
              color: "#475569",
              backgroundColor: "#F8FAFC",
            }}
          >
            <Search size={19} />
          </IconButton>

          <IconButton
            onClick={(event) => setNotificationAnchor(event.currentTarget)}
            aria-label="Open notifications"
            sx={{
              color: "#475569",
              backgroundColor: "#F8FAFC",
            }}
          >
              <Badge badgeContent={dueCount} color="error">
              <Bell size={19} />
            </Badge>
          </IconButton>

          <Box
            display="flex"
            alignItems="center"
            gap={1.2}
            sx={{ ml: 1 }}
          >
            <Avatar
              sx={{
                width: 36,
                height: 36,
                bgcolor: "#DBEAFE",
                color: "#1D4ED8",
                fontWeight: 700,
                fontSize: 14,
              }}
            >
              A
            </Avatar>

            <Box sx={{ display: { xs: "none", sm: "block" } }}>
              <Typography fontSize={13} fontWeight={700}>
                Advisor
              </Typography>
              <Typography fontSize={11} color="text.secondary">
                Student Support
              </Typography>
            </Box>
          </Box>
        </Box>
      </Toolbar>
      <Dialog open={searchOpen} onClose={() => setSearchOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle>Find a student</DialogTitle>
        <DialogContent>
          <Box component="form" onSubmit={submitSearch} display="flex" gap={1} py={1}>
            <TextField autoFocus fullWidth size="small" label="Name or student ID" value={query} onChange={(event) => setQuery(event.target.value)} />
            <Button type="submit" variant="contained">Search</Button>
          </Box>
        </DialogContent>
      </Dialog>
      <Menu anchorEl={notificationAnchor} open={Boolean(notificationAnchor)} onClose={() => setNotificationAnchor(null)}>
        <MenuItem disabled sx={{ fontWeight: 700 }}>Follow-ups needing attention</MenuItem>
        {state.tasks.filter((task) => !task.closedAt).slice(0, 4).map((task) => {
          const student = state.students.find((entry) => entry.id === task.studentId);
          const sla = getSlaState(task);
          return <MenuItem key={task.id} onClick={() => { navigate(`/students/${task.studentId}`); setNotificationAnchor(null); }}>{student?.name ?? task.studentId} · {sla.label}</MenuItem>;
        })}
        <MenuItem onClick={() => { navigate("/priority?status=due-soon"); setNotificationAnchor(null); }}>Open Priority Queue</MenuItem>
      </Menu>
    </AppBar>
  );
}

export default Topbar;
