
import { Box, Card, Typography, Chip } from "@mui/material";
import { Activity } from "lucide-react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

export default function EngagementChart({ data }) {
  return (
    <Card sx={{ p: 2.5, minWidth: 0, alignSelf: "start" }}>
      <Box sx={{
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: 1.5,
        mb: 2
      }}>
        <Box sx={{
          display: "flex",
          alignItems: "center",
          gap: 1.3
        }}>
          <Box sx={{
            width: 40,
            height: 40,
            borderRadius: "10px",
            bgcolor: "#EFF6FF",
            color: "#2563EB",
            display: "grid",
            placeItems: "center",
            flexShrink: 0
          }}>
            <Activity size={21} />
          </Box>

          <Box>
            <Typography sx={{
              fontSize: 17,
              fontWeight: 750
            }}>
              Four-week study engagement
            </Typography>

            <Typography sx={{
              fontSize: 12,
              color: "text.secondary",
              mt: 0.4
            }}>
              Academic activity compared with the personal baseline
            </Typography>
          </Box>
        </Box>

        <Chip
          size="small"
          label="Baseline: 82%"
          sx={{
            bgcolor: "#F1F5F9",
            color: "#475569",
            fontWeight: 600,
            fontSize: 11
          }}
        />
      </Box>

      <Box sx={{ width: "100%", height: 300, mt: 1 }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{ top: 20, right: 20, bottom: 8, left: 0 }}
          >
            <CartesianGrid
              stroke="#E2E8F0"
              strokeDasharray="4 4"
              vertical={false}
            />

            <XAxis
              dataKey="week"
              tick={{ fontSize: 11, fill: "#64748B" }}
              axisLine={{ stroke: "#E2E8F0" }}
              tickLine={false}
              tickMargin={10}
            />

            <YAxis
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
              tick={{ fontSize: 11, fill: "#64748B" }}
              tickFormatter={(value) => `${value}%`}
              axisLine={false}
              tickLine={false}
              width={45}
            />

            <Tooltip
              formatter={(value, name) => [`${value}%`, name]}
              contentStyle={{
                borderRadius: "10px",
                border: "1px solid #E2E8F0",
                boxShadow: "0 4px 16px rgba(15,23,42,0.08)",
                fontSize: 12
              }}
            />

            <Legend
              iconType="circle"
              iconSize={9}
              wrapperStyle={{
                fontSize: 11,
                paddingTop: 18
              }}
            />

            <ReferenceLine
              y={82}
              stroke="#94A3B8"
              strokeDasharray="5 4"
              label={{
                value: "Personal baseline",
                position: "insideTopRight",
                fontSize: 10,
                fill: "#64748B"
              }}
            />

            <Line
              type="monotone"
              dataKey="lms"
              name="LMS activity"
              stroke="#2563EB"
              strokeWidth={2.8}
              dot={{ r: 4, fill: "#2563EB", strokeWidth: 0 }}
              activeDot={{ r: 6 }}
            />

            <Line
              type="monotone"
              dataKey="attendance"
              name="Attendance"
              stroke="#0F766E"
              strokeWidth={2.8}
              dot={{ r: 4, fill: "#0F766E", strokeWidth: 0 }}
              activeDot={{ r: 6 }}
            />

            <Line
              type="monotone"
              dataKey="assessments"
              name="Assessment activity"
              stroke="#8B5CF6"
              strokeWidth={2.8}
              dot={{ r: 4, fill: "#8B5CF6", strokeWidth: 0 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </Box>
    </Card>
  );
}
