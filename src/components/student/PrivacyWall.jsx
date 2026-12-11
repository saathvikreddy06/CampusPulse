
import { Box, Card, Typography } from "@mui/material";
import { LockKeyhole, ShieldCheck } from "lucide-react";

export default function PrivacyWall() {
  return (
    <Card sx={{
      p: 2,
      bgcolor: "#F0FDFA",
      borderColor: "#99F6E4",
      boxShadow: "none"
    }}>
      <Box sx={{
        display: "flex",
        alignItems: "flex-start",
        gap: 1.5
      }}>
        <Box sx={{
          width: 40,
          height: 40,
          borderRadius: "10px",
          bgcolor: "#CCFBF1",
          color: "#0F766E",
          display: "grid",
          placeItems: "center",
          flexShrink: 0
        }}>
          <LockKeyhole size={20} />
        </Box>

        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Box sx={{
            display: "flex",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 0.8
          }}>
            <Typography sx={{
              fontWeight: 750,
              fontSize: 14,
              color: "#115E59"
            }}>
              Clinical Data Locked
            </Typography>

            <ShieldCheck size={15} color="#0F766E" />
          </Box>

          <Typography sx={{
            fontSize: 12,
            color: "#475569",
            mt: 0.7,
            lineHeight: 1.7
          }}>
            Private wellbeing and counselling records are accessible
            only to authorized wellbeing personnel. Academic advisors
            can view study-related signals and recommended support
            actions only.
          </Typography>

          <Box sx={{
            display: "inline-flex",
            alignItems: "center",
            gap: 0.6,
            mt: 1.2,
            px: 1,
            py: 0.5,
            borderRadius: "6px",
            bgcolor: "#CCFBF1"
          }}>
            <ShieldCheck size={12} color="#0F766E" />

            <Typography sx={{
              fontSize: 10,
              fontWeight: 600,
              color: "#0F766E"
            }}>
              Restricted to authorized personnel
            </Typography>
          </Box>
        </Box>
      </Box>
    </Card>
  );
}
