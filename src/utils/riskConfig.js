
import {
  CheckCircle,
  Eye,
  AlertCircle,
  AlertTriangle,
} from "lucide-react";

// Visual labels may be used for presentation. Methodology action levels are
// GREEN, YELLOW and RED; Elevated is visual-only and never changes scoring.
export const riskConfig = {
  Stable: {
    color: "#16A34A",
    background: "#DCFCE7",
    label: "Stable",
    methodologyLevel: "GREEN",
    Icon: CheckCircle,
  },

  Monitor: {
    color: "#CA8A04",
    background: "#FEF9C3",
    label: "Monitor",
    methodologyLevel: "YELLOW",
    Icon: Eye,
  },

  Elevated: {
    color: "#EA580C",
    background: "#FFEDD5",
    label: "Elevated",
    methodologyLevel: null,
    visualOnly: true,
    Icon: AlertCircle,
  },

  Priority: {
    color: "#DC2626",
    background: "#FEE2E2",
    label: "Priority",
    methodologyLevel: "RED",
    Icon: AlertTriangle,
  },
};
