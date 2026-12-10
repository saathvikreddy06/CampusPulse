
import { Suspense, lazy } from "react";
import { Box, CircularProgress } from "@mui/material";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/layout/Layout";
import { AppProvider } from "./context/AppContext";

const Dashboard = lazy(() => import("./pages/Dashboard"));
const PriorityQueue = lazy(() => import("./pages/PriorityQueue"));
const StudentTimeline = lazy(() => import("./pages/StudentTimeline"));
const EventSimulator = lazy(() => import("./pages/EventSimulator"));

function App() {
  return (
    <AppProvider>
    <BrowserRouter>
      <Suspense fallback={<Box minHeight="100vh" display="grid" sx={{ placeItems: "center" }}><CircularProgress size={28} /></Box>}>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/priority" element={<PriorityQueue />} />
          <Route path="/students" element={<StudentTimeline />} />
          <Route path="/students/:studentId" element={<StudentTimeline />} />
          <Route path="/simulator" element={<EventSimulator />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
      </Suspense>
    </BrowserRouter>
    </AppProvider>
  );
}

export default App;
