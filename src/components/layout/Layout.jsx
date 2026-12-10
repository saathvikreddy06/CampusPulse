
import { useState } from "react";
import { Alert, Box, Snackbar } from "@mui/material";
import { Outlet } from "react-router-dom";

import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import { useAppState } from "../../context/useAppState";

function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { notice, dismissNotice } = useAppState();
  return (
    <Box sx={{ display: "flex", minHeight: "100vh", overflowX: "hidden" }}>
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      <Box
        sx={{
          flexGrow: 1,
          minWidth: 0,
          backgroundColor: "#F8FAFC",
        }}
      >
        <Topbar onMenu={() => setMobileOpen(true)} />

        <Box
          component="main"
          sx={{
            p: { xs: 1.5, sm: 2.5, lg: 3.5 },
            maxWidth: 1600,
            mx: "auto",
          }}
        >
          <Outlet />
        </Box>
      </Box>
      <Snackbar open={Boolean(notice)} autoHideDuration={4200} onClose={dismissNotice} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        {notice ? <Alert onClose={dismissNotice} severity={notice.severity} variant="filled" sx={{ width: "100%" }}>{notice.message}</Alert> : undefined}
      </Snackbar>
    </Box>
  );
}

export default Layout;
