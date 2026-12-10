
import {
  Box,
  Card,
  Typography,
} from "@mui/material";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

function RiskDistribution({ data = [] }) {
  const total = data.reduce(
    (sum, item) => sum + item.value,
    0
  );

  return (
    <Card
      sx={{
        width: "100%",
        maxWidth: "none",
        boxSizing: "border-box",
        p: 3,
        minHeight: 360,
        borderRadius: 3,
      }}
    >
      <Typography fontSize={17} fontWeight={700}>
        Student Risk Distribution
      </Typography>

      <Typography fontSize={12} color="text.secondary" mt={0.5}>
        Methodology action levels based on score and the 2-Signal Rule
      </Typography>

      <Box
        sx={{
          width: "100%",
          height: 240,
          position: "relative",
        }}
      >
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={88}
              paddingAngle={3}
              stroke="none"
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>

            <Tooltip
              formatter={(value, name) => [
                `${value.toLocaleString("en-IN")} students`,
                name,
              ]}
            />
          </PieChart>
        </ResponsiveContainer>

        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            textAlign: "center",
            pointerEvents: "none",
          }}
        >
          <Typography fontSize={26} fontWeight={800}>
            {total.toLocaleString("en-IN")}
          </Typography>

          <Typography fontSize={11} color="text.secondary">
            Total students
          </Typography>
        </Box>
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "1fr 1fr",
            md: `repeat(${Math.min(data.length, 3)}, 1fr)`,
          },
          gap: 2,
          mt: 2,
        }}
      >
        {data.map((item) => (
          <Box
            key={item.name}
            display="flex"
            alignItems="center"
            gap={1.2}
          >
            <Box
              sx={{
                width: 11,
                height: 11,
                borderRadius: "50%",
                bgcolor: item.color,
                flexShrink: 0,
              }}
            />

            <Box>
              <Typography fontSize={12} fontWeight={600}>
                {item.name}
              </Typography>

              <Typography fontSize={11} color="text.secondary">
                {item.value.toLocaleString("en-IN")} students ·{" "}
                {((item.value / total) * 100).toFixed(1)}%
              </Typography>
            </Box>
          </Box>
        ))}
      </Box>
    </Card>
  );
}

export default RiskDistribution;
