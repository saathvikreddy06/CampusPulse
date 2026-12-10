import { Box, Card, Typography } from "@mui/material";
import { CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export default function EngagementChart({ data }) {
  return <Card sx={{ p: 2.2 }}>
    <Typography fontWeight={750} fontSize={15}>Four-week study engagement</Typography>
    <Typography fontSize={10.5} color="text.secondary" mt={0.3}>Academic activity index · individual baseline reference at 82</Typography>
    <Box sx={{ width: "100%", height: 255, mt: 1 }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 12, right: 12, bottom: 0, left: -14 }}>
          <CartesianGrid stroke="#E2E8F0" strokeDasharray="3 3" />
          <XAxis dataKey="week" tick={{ fontSize: 10 }} />
          <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} tickFormatter={(value) => `${value}%`} />
          <Tooltip formatter={(value, name) => [`${value}%`, name]} />
          <Legend wrapperStyle={{ fontSize: 10 }} />
          <ReferenceLine y={82} stroke="#94A3B8" strokeDasharray="5 4" label={{ value: "Personal baseline", fontSize: 9, fill: "#64748B" }} />
          <Line type="monotone" dataKey="lms" name="LMS activity" stroke="#2563EB" strokeWidth={2.4} dot={{ r: 3 }} />
          <Line type="monotone" dataKey="attendance" name="Attendance" stroke="#0F766E" strokeWidth={2.4} dot={{ r: 3 }} />
          <Line type="monotone" dataKey="assessments" name="Assessment activity" stroke="#8B5CF6" strokeWidth={2.4} dot={{ r: 3 }} />
        </LineChart>
      </ResponsiveContainer>
    </Box>
  </Card>;
}
