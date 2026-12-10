
import {
  Box,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Divider,
} from "@mui/material";

import {
  LayoutDashboard,
  Users,
  Clock,
  Activity,
  GraduationCap,
} from "lucide-react";

import { NavLink } from "react-router-dom";

const drawerWidth = 250;

const menuItems = [
  {
    title: "Dashboard",
    path: "/",
    Icon: LayoutDashboard,
  },
  {
    title: "Priority Queue",
    path: "/priority",
    Icon: Clock,
  },
  {
    title: "Student Timeline",
    path: "/students",
    Icon: Users,
  },
  {
    title: "Event Simulator",
    path: "/simulator",
    Icon: Activity,
  },
];

function Sidebar({ mobileOpen = false, onClose = () => {} }) {
  const drawerContent = (
    <>
      {/* Brand */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1.5,
          px: 1.5,
          mb: 4,
        }}
      >
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: 2,
            backgroundColor: "#2563EB",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#FFFFFF",
          }}
        >
          <GraduationCap size={23} />
        </Box>

        <Box>
          <Typography fontWeight={800} fontSize={19}>
            CampusPulse
          </Typography>
          <Typography fontSize={11} color="text.secondary">
            Student Success Platform
          </Typography>
        </Box>
      </Box>

      <Typography
        sx={{
          px: 1.5,
          mb: 1.5,
          fontSize: 11,
          fontWeight: 700,
          color: "#94A3B8",
          letterSpacing: 1,
        }}
      >
        WORKSPACE
      </Typography>

      <List sx={{ p: 0 }}>
        {menuItems.map(({ title, path, Icon }) => (
          <ListItemButton
            key={path}
            component={NavLink}
            to={path}
            end={path === "/"}
            onClick={onClose}
            sx={{
              borderRadius: 2,
              mb: 0.7,
              py: 1.2,
              color: "#475569",

              "&.active": {
                backgroundColor: "#EFF6FF",
                color: "#2563EB",
                "& .MuiListItemIcon-root": {
                  color: "#2563EB",
                },
              },

              "&:hover": {
                backgroundColor: "#F1F5F9",
              },
            }}
          >
            <ListItemIcon sx={{ minWidth: 38, color: "inherit" }}>
              <Icon size={19} />
            </ListItemIcon>

            <ListItemText
              primary={title}
              primaryTypographyProps={{
                fontSize: 13.5,
                fontWeight: 600,
              }}
            />
          </ListItemButton>
        ))}
      </List>

      <Box sx={{ flexGrow: 1 }} />

      <Divider sx={{ mb: 2 }} />

      <Box sx={{ px: 1.5, pb: 1 }}>
        <Typography fontSize={11} color="text.secondary">
          CAMPUSPULSE
        </Typography>
        <Typography fontSize={12} color="text.secondary">
          Advisor workspace · Demo
        </Typography>
      </Box>
    </>
  );
  return (
    <>
      <Drawer variant="permanent" sx={{ display: { xs: "none", md: "block" }, width: drawerWidth, flexShrink: 0, "& .MuiDrawer-paper": { width: drawerWidth, boxSizing: "border-box", borderRight: "1px solid #E2E8F0", backgroundColor: "#FFFFFF", padding: "20px 14px" } }}>
        {drawerContent}
      </Drawer>
      <Drawer variant="temporary" open={mobileOpen} onClose={onClose} ModalProps={{ keepMounted: true }} sx={{ display: { xs: "block", md: "none" }, "& .MuiDrawer-paper": { width: drawerWidth, boxSizing: "border-box", padding: "20px 14px" } }}>
        {drawerContent}
      </Drawer>
    </>
  );
}

export { drawerWidth };
export default Sidebar;
