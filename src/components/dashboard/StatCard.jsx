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
      setCount(Math.round(target * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) animationFrame = requestAnimationFrame(animate);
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
      <Box display="flex" justifyContent="space-between" alignItems="flex-start" gap={1}>
        <Box minWidth={0}>
          <Typography fontSize={12.5} color="text.secondary" fontWeight={650}>{stat.title}</Typography>
          <Typography fontSize={{ xs: 29, md: 32 }} fontWeight={780} mt={0.9} color="#0F172A">
            {count.toLocaleString("en-IN")}
          </Typography>
        </Box>
        <Box sx={{ width: 42, height: 42, borderRadius: 2.5, bgcolor: style.background, color: style.color, display: "grid", placeItems: "center", flexShrink: 0 }}>
          <Icon size={20} />
        </Box>
      </Box>
      <Box display="flex" alignItems="center" gap={0.75} mt={1.35} minWidth={0}>
        <Box sx={{ width: 7, height: 7, borderRadius: "50%", bgcolor: style.color, flexShrink: 0 }} />
        <Typography fontSize={10.5} fontWeight={750} color={style.color} whiteSpace="nowrap">
          {stat.change}
        </Typography>
        <Typography fontSize={10.5} color="text.secondary" noWrap>
          {stat.description}
        </Typography>
      </Box>
    </>
  );

  return (
    <Card
      className="dashboard-card"
      sx={{ height: "100%", borderRadius: 3, overflow: "hidden" }}
    >
      {to ? (
        <CardActionArea component={Link} to={to} aria-label={"Open " + stat.title} sx={{ p: 2, height: "100%", textAlign: "left" }}>
          {content}
        </CardActionArea>
      ) : <Box p={2}>{content}</Box>}
    </Card>
  );
}

export default StatCard;
