import { Chip } from "@mui/material";
import { ACTION_LEVELS } from "../../data/signalConfig";

export default function RiskBadge({ result, compact = false }) {
  if (!result) return null;
  const level = ACTION_LEVELS[result.actionLevel];
  const label = result.suppressed ? `RED score · alert held (${result.uniqueSignalCount}/2 types)` : level.label;
  return <Chip size="small" label={compact ? (result.suppressed ? "RED held" : level.shortLabel) : label}
    sx={{ height: 25, fontWeight: 750, fontSize: 11, color: result.suppressed ? "#991B1B" : level.color,
      bgcolor: result.suppressed ? "#FFF7ED" : level.background, border: result.suppressed ? "1px solid #FED7AA" : "none" }} />;
}
