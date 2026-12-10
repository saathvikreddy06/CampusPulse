
import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    mode: "light",

    primary: {
      main: "#2563EB",
      dark: "#1D4ED8",
      light: "#DBEAFE",
      contrastText: "#FFFFFF",
    },

    secondary: {
      main: "#0F766E",
      dark: "#115E59",
      light: "#CCFBF1",
      contrastText: "#FFFFFF",
    },

    background: {
      default: "#F8FAFC",
      paper: "#FFFFFF",
    },

    text: {
      primary: "#0F172A",
      secondary: "#475569",
    },

    success: {
      main: "#16A34A",
      light: "#DCFCE7",
      dark: "#166534",
    },

    warning: {
      main: "#CA8A04",
      light: "#FEF9C3",
      dark: "#854D0E",
    },

    error: {
      main: "#DC2626",
      light: "#FEE2E2",
      dark: "#991B1B",
    },

    info: {
      main: "#8B5CF6",
      light: "#EDE9FE",
      dark: "#6D28D9",
    },

    divider: "#E2E8F0",
  },

  typography: {
    fontFamily: "'Inter', 'Roboto', sans-serif",

    h4: { fontWeight: 750 },
    h5: { fontWeight: 700 },
    h6: { fontWeight: 650 },

    button: {
      textTransform: "none",
      fontWeight: 600,
    },
  },

  shape: {
    borderRadius: 12,
  },

  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          border: "1px solid #E2E8F0",
          borderRadius: 14,
          boxShadow: "0 2px 8px rgba(15,23,42,0.035)",
          transition: "all 180ms ease",
        },
      },
    },

    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 9,
          padding: "9px 18px",
        },
      },
    },

    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
        },
      },
    },
  },
});

export default theme;
