import { Box } from "@mui/material";
import logo from "../../assets/campuspulse-logo.png.png";

export default function BrandLogo({ width = 224 }) {
  return (
    <Box
      component="img"
      src={logo}
      alt="CampusPulse student early warning system"
      sx={{
        display: "block",
        width,
        maxWidth: "100%",
        height: "auto",
        objectFit: "contain",
      }}
    />
  );
}
