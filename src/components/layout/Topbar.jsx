import { useState } from "react";
import {
  AppBar,
  Avatar,
  Badge,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Menu,
  MenuItem,
  TextField,
  Toolbar,
  Typography,
} from "@mui/material";
import {
  Bell,
  ChevronDown,
  Menu as MenuIcon,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw,
  Search,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAppState } from "../../context/useAppState";
import { getSlaState } from "../../utils/dateUtils";
import BrandLogo from "./BrandLogo";

function pageContext(pathname) {
  if (pathname === "/") return "Dashboard";
  if (pathname === "/priority") return "Priority Queue";
  if (pathname === "/students") return "Student Timeline";
  if (pathname.startsWith("/students/")) return "Student Overview";
  if (pathname === "/simulator") return "Event Simulator";
  return "Advisor Workspace";
}

export default function Topbar({
  sidebarCollapsed = false,
  onMenu = () => {},
  onToggleSidebar = () => {},
}) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [notificationAnchor, setNotificationAnchor] = useState(null);
  const [profileAnchor, setProfileAnchor] = useState(null);
  const [resetOpen, setResetOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { state, dispatch, notify } = useAppState();

  const openTasks = state.tasks.filter((task) => !task.closedAt);
  const dueCount = openTasks.filter((task) => {
    const sla = getSlaState(task);
    return sla.overdue || sla.dueSoon;
  }).length;

  const submitSearch = (event) => {
    event.preventDefault();
    const value = query.trim();
    if (!value) return;
    navigate("/priority?query=" + encodeURIComponent(value));
    setSearchOpen(false);
    setQuery("");
  };

  const confirmReset = () => {
    dispatch({ type: "RESET" });
    notify("Demo data restored to the original 40-student scenario.");
    setResetOpen(false);
  };

  const title = pageContext(location.pathname);

  return (
    <>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          bgcolor: "rgba(255,255,255,0.96)",
          color: "#0F172A",
          borderBottom: "1px solid #E2E8F0",
          backdropFilter: "blur(12px)",
        }}
      >
        <Toolbar
          sx={{
            minHeight: "76px !important",
            px: { xs: 1.25, sm: 2.5, lg: 3.5 },
            justifyContent: "space-between",
            gap: { xs: 0.5, sm: 1.5 },
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", minWidth: 0, gap: { xs: 0.5, sm: 1.25 } }}>
            <IconButton
              onClick={onMenu}
              aria-label="Open navigation"
              sx={{ display: { xs: "inline-flex", md: "none" }, color: "#475569" }}
            >
              <MenuIcon size={20} />
            </IconButton>
            <IconButton
              onClick={onToggleSidebar}
              aria-label={sidebarCollapsed ? "Expand navigation" : "Collapse navigation"}
              aria-expanded={!sidebarCollapsed}
              sx={{ display: { xs: "none", md: "inline-flex" }, color: "#475569" }}
            >
              {sidebarCollapsed ? <PanelLeftOpen size={19} /> : <PanelLeftClose size={19} />}
            </IconButton>

            {sidebarCollapsed && (
              <Box sx={{ display: { xs: "none", md: "block" }, mr: 0.5, flexShrink: 0 }}>
                <BrandLogo width={190} />
              </Box>
            )}
            {sidebarCollapsed && (
              <Divider orientation="vertical" flexItem sx={{ display: { xs: "none", md: "block" }, mr: 1.2 }} />
            )}

            <Box sx={{ minWidth: 0 }}>
              <Typography
                fontSize={10}
                fontWeight={800}
                letterSpacing={1}
                color="#64748B"
                sx={{ display: { xs: "none", sm: "block" } }}
              >
                ADVISOR WORKSPACE
              </Typography>
              <Typography fontSize={{ xs: 15, sm: 17 }} fontWeight={750} noWrap>
                {title}
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: "flex", alignItems: "center", gap: { xs: 0.25, sm: 0.75 }, flexShrink: 0 }}>
            <Button
              onClick={() => setSearchOpen(true)}
              startIcon={<Search size={16} />}
              variant="outlined"
              size="small"
              sx={{
                display: { xs: "none", md: "inline-flex" },
                minWidth: 158,
                justifyContent: "flex-start",
                color: "#64748B",
                borderColor: "#E2E8F0",
                bgcolor: "#F8FAFC",
                fontWeight: 500,
                px: 1.25,
              }}
            >
              Search students
            </Button>
            <IconButton
              onClick={() => setSearchOpen(true)}
              aria-label="Search students"
              sx={{ display: { xs: "inline-flex", md: "none" }, color: "#475569" }}
            >
              <Search size={19} />
            </IconButton>

            <IconButton
              onClick={(event) => setNotificationAnchor(event.currentTarget)}
              aria-label="Open notifications"
              aria-haspopup="menu"
              aria-expanded={Boolean(notificationAnchor)}
              sx={{ color: "#475569" }}
            >
              <Badge badgeContent={dueCount} max={99} color="error">
                <Bell size={19} />
              </Badge>
            </IconButton>

            <Button
              onClick={(event) => setProfileAnchor(event.currentTarget)}
              aria-label="Open advisor menu"
              aria-haspopup="menu"
              aria-expanded={Boolean(profileAnchor)}
              color="inherit"
              sx={{
                minWidth: 0,
                px: { xs: 0.5, sm: 1 },
                ml: { xs: 0, sm: 0.5 },
                borderRadius: 2,
                textTransform: "none",
                "&:hover": { bgcolor: "#F8FAFC" },
                "& .MuiButton-endIcon": { display: { xs: "none", sm: "inline-flex" } },
              }}
              endIcon={<ChevronDown size={14} />}
            >
              <Avatar
                sx={{
                  width: 34,
                  height: 34,
                  bgcolor: "#DBEAFE",
                  color: "#1D4ED8",
                  fontSize: 13,
                  fontWeight: 800,
                }}
              >
                A
              </Avatar>
              <Box sx={{ display: { xs: "none", sm: "block" }, textAlign: "left", ml: 1 }}>
                <Typography fontSize={12.5} fontWeight={750} lineHeight={1.3}>Advisor</Typography>
                <Typography fontSize={10.5} color="text.secondary" lineHeight={1.3}>Student Support</Typography>
              </Box>
            </Button>
          </Box>
        </Toolbar>
      </AppBar>

      <Menu
        anchorEl={notificationAnchor}
        open={Boolean(notificationAnchor)}
        onClose={() => setNotificationAnchor(null)}
        slotProps={{ paper: { sx: { mt: 1, width: 340, maxWidth: "calc(100vw - 24px)", border: "1px solid #E2E8F0", borderRadius: 2.5, boxShadow: "0 16px 40px rgba(15,23,42,.12)" } } }}
      >
        <Box sx={{ px: 2, py: 1.25 }}>
          <Typography fontSize={13} fontWeight={750}>Follow-ups</Typography>
          <Typography fontSize={11} color="text.secondary">{dueCount} due soon or overdue</Typography>
        </Box>
        <Divider />
        {openTasks.length === 0 ? (
          <MenuItem disabled sx={{ whiteSpace: "normal", py: 1.5 }}>No open follow-ups right now.</MenuItem>
        ) : openTasks.slice(0, 5).map((task) => {
          const student = state.students.find((entry) => entry.id === task.studentId);
          const sla = getSlaState(task);
          return (
            <MenuItem
              key={task.id}
              onClick={() => {
                navigate("/students/" + task.studentId);
                setNotificationAnchor(null);
              }}
              sx={{ whiteSpace: "normal", py: 1.1, alignItems: "flex-start" }}
            >
              <Box sx={{ minWidth: 0 }}>
                <Typography fontSize={12.5} fontWeight={700}>{student?.name ?? task.studentId}</Typography>
                <Typography fontSize={11} color={sla.overdue ? "error.main" : sla.dueSoon ? "warning.dark" : "text.secondary"}>
                  {sla.overdue ? "Overdue" : sla.label}
                </Typography>
              </Box>
            </MenuItem>
          );
        })}
        <Divider />
        <MenuItem
          onClick={() => {
            navigate("/priority?status=due-soon");
            setNotificationAnchor(null);
          }}
          sx={{ color: "#1D4ED8", fontWeight: 700 }}
        >
          Open Priority Queue
        </MenuItem>
      </Menu>

      <Menu
        anchorEl={profileAnchor}
        open={Boolean(profileAnchor)}
        onClose={() => setProfileAnchor(null)}
        slotProps={{ paper: { sx: { mt: 1, width: 230, border: "1px solid #E2E8F0", borderRadius: 2.5 } } }}
      >
        <Box sx={{ px: 2, py: 1 }}>
          <Typography fontSize={13} fontWeight={750}>Advisor</Typography>
          <Typography fontSize={11} color="text.secondary">Student Support workspace</Typography>
        </Box>
        <Divider />
        <MenuItem
          onClick={() => {
            setProfileAnchor(null);
            setResetOpen(true);
          }}
          sx={{ color: "#B91C1C", gap: 1 }}
        >
          <RotateCcw size={16} />
          Reset demo data
        </MenuItem>
      </Menu>

      <Dialog open={searchOpen} onClose={() => setSearchOpen(false)} fullWidth maxWidth="sm">
        <Box component="form" onSubmit={submitSearch}>
          <DialogTitle>Find a student</DialogTitle>
          <DialogContent>
            <Typography fontSize={13} color="text.secondary" mb={1.5}>
              Search the priority queue by student name or ID.
            </Typography>
            <TextField
              autoFocus
              fullWidth
              required
              label="Student name or ID"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button onClick={() => setSearchOpen(false)} color="inherit">Cancel</Button>
            <Button type="submit" variant="contained" disabled={!query.trim()}>Search queue</Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Dialog open={resetOpen} onClose={() => setResetOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Reset demo workspace?</DialogTitle>
        <DialogContent>
          <Typography fontSize={13} color="text.secondary">
            This restores the seeded student cohort, tasks, and activity feed.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setResetOpen(false)} color="inherit">Keep current demo</Button>
          <Button onClick={confirmReset} variant="contained" color="error" startIcon={<RotateCcw size={15} />}>
            Reset demo
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
