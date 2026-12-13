
import { Box, Card, Typography, LinearProgress } from "@mui/material";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { ChartPie } from "lucide-react";

function RiskDistribution({ data = [] }) {
  const total = data.reduce(
    (sum, item) => sum + item.value,
    0
  );

  return (
    <Card
      sx={{
        width: "100%",
        minWidth: 0,
        boxSizing: "border-box",
        p: { xs: 2, md: 2.75 },
        borderRadius: 3,
        border: "1px solid #E2E8F0",
        boxShadow: "0 2px 8px rgba(15,23,42,0.03)",
      }}
    >
      {/* Section heading */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <ChartPie size={20} color="#2563EB" />

        <Typography
          sx={{
            fontSize: 17,
            fontWeight: 750,
            color: "#0F172A",
          }}
        >
          Student Risk Distribution
        </Typography>
      </Box>

      <Typography
        sx={{
          fontSize: 12,
          color: "#64748B",
          mt: 0.6,
          lineHeight: 1.6,
        }}
      >
        Methodology action levels based on score and the 2-Signal Rule
      </Typography>

      {/* Chart and risk breakdown */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            md: "minmax(220px, 0.8fr) minmax(0, 1.2fr)",
          },
          alignItems: "center",
          gap: { xs: 2, md: 4 },
          mt: 2,
        }}
      >
        {/* Donut chart */}
        <Box
          sx={{
            width: "100%",
            height: 240,
            position: "relative",
            minWidth: 0,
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
                innerRadius={72}
                outerRadius={104}
                paddingAngle={3}
                stroke="none"
                cornerRadius={3}
              >
                {data.map((entry) => (
                  <Cell
                    key={entry.name}
                    fill={entry.color}
                  />
                ))}
              </Pie>

              <Tooltip
                formatter={(value, name) => [
                  `${Number(value).toLocaleString("en-IN")} students`,
                  name,
                ]}
                contentStyle={{
                  borderRadius: 12,
                  border: "1px solid #E2E8F0",
                  boxShadow: "0 4px 15px rgba(15,23,42,0.08)",
                  fontSize: 12,
                }}
              />
            </PieChart>
          </ResponsiveContainer>

          {/* Total students */}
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
            <Typography
              sx={{
                fontSize: 34,
                fontWeight: 850,
                color: "#0F172A",
                lineHeight: 1.2,
                letterSpacing: "-1px",
              }}
            >
              {total.toLocaleString("en-IN")}
            </Typography>

            <Typography
              sx={{
                fontSize: 11,
                color: "#64748B",
                fontWeight: 600,
                mt: 0.5,
              }}
            >
              Total students
            </Typography>
          </Box>
        </Box>

        {/* Risk category breakdown */}
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 1.5,
          }}
        >
          {data.map((item) => {
            const percentage =
              total > 0 ? (item.value / total) * 100 : 0;

            return (
              <Box
                key={item.name}
                sx={{
                  p: 1.6,
                  borderRadius: 2.5,
                  bgcolor: "#F8FAFC",
                  border: "1px solid #E2E8F0",
                  borderLeft: `3px solid ${item.color}`,
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 1,
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                    }}
                  >
                    <Box
                      sx={{
                        width: 9,
                        height: 9,
                        borderRadius: "50%",
                        bgcolor: item.color,
                        flexShrink: 0,
                      }}
                    />

                    <Typography
                      sx={{
                        fontSize: 12,
                        fontWeight: 750,
                        color: item.color,
                      }}
                    >
                      {item.name}
                    </Typography>
                  </Box>

                  <Typography
                    sx={{
                      fontSize: 20,
                      fontWeight: 800,
                      color: "#0F172A",
                    }}
                  >
                    {item.value.toLocaleString("en-IN")}
                  </Typography>
                </Box>

                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.5,
                    mt: 1,
                  }}
                >
                  <LinearProgress
                    variant="determinate"
                    value={percentage}
                    sx={{
                      flex: 1,
                      height: 6,
                      borderRadius: 10,
                      bgcolor: "#E2E8F0",
                      "& .MuiLinearProgress-bar": {
                        bgcolor: item.color,
                        borderRadius: 10,
                      },
                    }}
                  />

                  <Typography
                    sx={{
                      fontSize: 11,
                      fontWeight: 750,
                      color: "#64748B",
                      minWidth: 42,
                      textAlign: "right",
                    }}
                  >
                    {percentage.toFixed(1)}%
                  </Typography>
                </Box>
              </Box>
            );
          })}
        </Box>
      </Box>
    </Card>
  );
}

export default RiskDistribution;
