import { Box, Card, Typography } from "@mui/material";
import { LockKeyhole, ShieldCheck } from "lucide-react";

export default function PrivacyWall() {
  return <Card sx={{ p: 2.2, bgcolor: "#F0FDFA", borderColor: "#99F6E4", boxShadow: "none" }}>
    <Box display="flex" alignItems="flex-start" gap={1.5}>
      <Box sx={{ width: 38, height: 38, borderRadius: 2, bgcolor: "#CCFBF1", color: "#0F766E", display: "grid", placeItems: "center", flexShrink: 0 }}><LockKeyhole size={19} /></Box>
      <Box>
        <Box display="flex" alignItems="center" gap={0.8}>
          <Typography fontWeight={750} fontSize={14}>Clinical Data Locked</Typography><ShieldCheck size={15} color="#0F766E" />
        </Box>
        <Typography fontSize={12} color="text.secondary" mt={0.45} lineHeight={1.6}>
          Private wellbeing and counselling records are accessible only to authorized wellbeing personnel. Academic advisors can view study-related signals and recommended support actions only.
        </Typography>
      </Box>
    </Box>
  </Card>;
}
