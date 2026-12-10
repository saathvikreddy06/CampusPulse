import {
  Box,
  Divider,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  Activity,
  Clock3,
  LayoutDashboard,
  Users,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import BrandLogo from "./BrandLogo";

const expandedWidth = 270;
const compactWidth = 82;

const menuItems = [
  { title: "Dashboard", path: "/", Icon: LayoutDashboard },
  { title: "Priority Queue", path: "/priority", Icon: Clock3 },
  { title: "Student Timeline", path: "/students", Icon: Users },
  { title: "Event Simulator", path: "/simulator", Icon: Activity },
];

function Sidebar({ collapsed = false, mobileOpen = false, onClose = () => {} }) {
  const desktopWidth = collapsed ? compactWidth : expandedWidth;

  const drawerContent = (isCompact) => (
    <Box
      component="nav"
      aria-label="Main navigation"
      sx={{ display: "flex", flexDirection: "column", height: "100%" }}
    >
      {!isCompact && (
        <Box
          component={NavLink}
          to="/"
          aria-label="CampusPulse dashboard"
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            px: 0.5,
            py: 1.5,
            mb: 3,
            borderRadius: 2.5,
            textDecoration: "none",
            "&:hover": { bgcolor: "#F8FAFC" },
          }}
        >
          <BrandLogo width={236} />
        </Box>
      )}

      {!isCompact && (
        <Typography
          sx={{
            px: 1.5,
            mb: 1,
            fontSize: 10,
            fontWeight: 800,
            color: "#94A3B8",
            letterSpacing: 1.1,
          }}
        >
          WORKSPACE
        </Typography>
      )}

      <List sx={{ p: 0, display: "grid", gap: 0.6 }}>
        {menuItems.map(({ title, path, Icon }) => (
          <Tooltip
            key={path}
            title={isCompact ? title : ""}
            placement="right"
            disableHoverListener={!isCompact}
          >
            <ListItemButton
              component={NavLink}
              to={path}
              end={path === "/"}
              onClick={onClose}
              aria-label={title}
              sx={{
                position: "relative",
                minHeight: 48,
                px: isCompact ? 0 : 1.5,
                py: 1.15,
                justifyContent: isCompact ? "center" : "flex-start",
                borderRadius: 2,
                color: "#475569",
                transition: "background-color 160ms ease, color 160ms ease",
                "&.active": {
                  bgcolor: "#EFF6FF",
                  color: "#1D4ED8",
                  "& .MuiListItemIcon-root": { color: "#2563EB" },
                  "&::before": {
                    content: '""',
                    position: "absolute",
                    left: 0,
                    top: 10,
                    bottom: 10,
                    width: 3,
                    borderRadius: 2,
                    bgcolor: "#2563EB",
                  },
                },
                "&:hover": { bgcolor: "#F8FAFC" },
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: isCompact ? 0 : 40,
                  justifyContent: "center",
                  color: "inherit",
                }}
              >
                <Icon size={19} strokeWidth={2} />
              </ListItemIcon>
              {!isCompact && (
                <ListItemText
                  primary={title}
                  primaryTypographyProps={{ fontSize: 13.5, fontWeight: 650 }}
                />
              )}
            </ListItemButton>
          </Tooltip>
        ))}
      </List>

      <Box sx={{ flexGrow: 1 }} />

      {!isCompact && (
        <>
          <Divider sx={{ mb: 1.5 }} />
          <Box sx={{ px: 1.5, pb: 0.5 }}>
            <Typography fontSize={11} fontWeight={700} color="#334155">
              Advisor workspace
            </Typography>
            <Typography fontSize={11} color="text.secondary">
              Demo environment
            </Typography>
          </Box>
        </>
      )}
    </Box>
  );

  return (
    <>
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: "none", md: "block" },
          width: desktopWidth,
          flexShrink: 0,
          transition: "width 180ms ease",
          "& .MuiDrawer-paper": {
            width: desktopWidth,
            boxSizing: "border-box",
            overflowX: "hidden",
            borderRight: "1px solid #E2E8F0",
            bgcolor: "#FFFFFF",
            p: collapsed ? "16px 8px" : "18px 16px",
            transition: "width 180ms ease",
          },
        }}
      >
        {drawerContent(collapsed)}
      </Drawer>

      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: "block", md: "none" },
          "& .MuiDrawer-paper": {
            width: expandedWidth,
            maxWidth: "calc(100vw - 48px)",
            boxSizing: "border-box",
            p: "18px 16px",
            borderRight: "1px solid #E2E8F0",
          },
        }}
      >
        {drawerContent(false)}
      </Drawer>
    </>
  );
}

export { expandedWidth, compactWidth };
export default Sidebar;
