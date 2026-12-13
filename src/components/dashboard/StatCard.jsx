
import { useEffect, useState } from "react";
import { Box, Card, CardActionArea, Typography } from "@mui/material";
import { Link } from "react-router-dom";
import { AlertTriangle, Clock, HeartHandshake, Users } from "lucide-react";

const iconMap = { Users, AlertTriangle, Clock, HeartHandshake };

const styleMap = {
  primary: { color: "#2563EB", background: "#DBEAFE" },
  danger: { color: "#DC2626", background: "#FEE2E2" },
  warning: { color: "#CA8A04", background: "#FEF9C3" },
  success: { color: "#16A34A", background: "#DCFCE7" },
};

function useCountUp(target, duration = 800) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTime;
    let animationFrame;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      animationFrame = requestAnimationFrame(() => setCount(target));
      return () => cancelAnimationFrame(animationFrame);
    }

    const animate = (timestamp) => {
      if (!startTime) startTime = timestamp;

      const progress = Math.min((timestamp - startTime) / duration, 1);

      setCount(
        Math.round(target * (1 - Math.pow(1 - progress, 3)))
      );

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    animationFrame = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(animationFrame);
  }, [target, duration]);

  return count;
}

function StatCard({ stat, to }) {
  const count = useCountUp(stat.value);
  const Icon = iconMap[stat.icon] || Users;
  const style = styleMap[stat.type] || styleMap.primary;

  const content = (
    <>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 1.5,
        }}
      >
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography
            sx={{
              fontSize: 12.5,
              fontWeight: 650,
              color: "#64748B",
              lineHeight: 1.5,
            }}
          >
            {stat.title}
          </Typography>

          <Typography
            sx={{
              fontSize: { xs: 30, md: 36 },
              fontWeight: 800,
              color: "#0F172A",
              lineHeight: 1.2,
              letterSpacing: "-1px",
              mt: 1,
            }}
          >
            {count.toLocaleString("en-IN")}
          </Typography>
        </Box>

        <Box
          sx={{
            width: 44,
            height: 44,
            borderRadius: 2.5,
            bgcolor: style.background,
            color: style.color,
            display: "grid",
            placeItems: "center",
            flexShrink: 0,
          }}
        >
          <Icon size={21} />
        </Box>
      </Box>

      <Box
        sx={{
          mt: 2,
          pt: 1.5,
          borderTop: "1px solid #F1F5F9",
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 0.8,
          }}
        >
          <Box
            sx={{
              width: 7,
              height: 7,
              borderRadius: "50%",
              bgcolor: style.color,
              flexShrink: 0,
            }}
          />

          <Typography
            sx={{
              fontSize: 11.5,
              fontWeight: 750,
              color: style.color,
            }}
          >
            {stat.change}
          </Typography>
        </Box>

        <Typography
          sx={{
            fontSize: 11,
            color: "#64748B",
            mt: 0.65,
            lineHeight: 1.5,
          }}
        >
          {stat.description}
        </Typography>
      </Box>
    </>
  );

  return (
    <Card
      className="dashboard-card"
      sx={{
        height: "100%",
        borderRadius: 3,
        overflow: "hidden",
        border: "1px solid #E2E8F0",
        borderTop: `3px solid ${style.color}`,
        boxShadow: "0 2px 8px rgba(15,23,42,0.04)",
        transition: "transform 0.2s, box-shadow 0.2s",
        "&:hover": {
          transform: "translateY(-3px)",
          boxShadow: "0 8px 20px rgba(15,23,42,0.08)",
        },
      }}
    >
      {to ? (
        <CardActionArea
          component={Link}
          to={to}
          aria-label={"Open " + stat.title}
          sx={{
            p: 2.25,
            height: "100%",
            textAlign: "left",
            display: "flex",
            flexDirection: "column",
            alignItems: "stretch",
            justifyContent: "space-between",
          }}
        >
          {content}
        </CardActionArea>
      ) : (
        <Box sx={{ p: 2.25 }}>{content}</Box>
      )}
    </Card>
  );
}

export default StatCard;
