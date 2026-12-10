import { ACTION_LEVELS, ROLLING_WINDOW_DAYS, SIGNAL_TYPES } from "../data/signalConfig.js";

const DAY_MS = 24 * 60 * 60 * 1000;

export function calculateScore(signals = [], now = Date.now()) {
  const cutoff = Number(now) - ROLLING_WINDOW_DAYS * DAY_MS;
  const windowSignals = signals.filter((signal) => {
    const timestamp = new Date(signal.scoringDate ?? signal.date).getTime();
    return Number.isFinite(timestamp) && timestamp >= cutoff && timestamp <= Number(now);
  });
  const byType = new Map();
  for (const signal of windowSignals) {
    const config = SIGNAL_TYPES[signal.type];
    if (!config) continue;
    if (!byType.has(signal.type)) byType.set(signal.type, { ...config, events: [] });
    byType.get(signal.type).events.push(signal);
  }

  const qualifyingSignals = [...byType.values()];
  const score = Math.min(100, qualifyingSignals.reduce((sum, signal) => sum + signal.points, 0));
  const actionLevel = score >= 65 ? "RED" : score >= 40 ? "YELLOW" : "GREEN";
  const uniqueSignalCount = qualifyingSignals.length;
  const alertEligible = actionLevel === "RED" && uniqueSignalCount >= 2;
  const suppressed = actionLevel === "RED" && uniqueSignalCount < 2;
  let explanation;
  if (alertEligible) {
    explanation = `${uniqueSignalCount} different signal types in 14 days and a score of ${score} meet the RED check-in rule.`;
  } else if (suppressed) {
    explanation = `Score is ${score}, but only ${uniqueSignalCount} signal type is active in 14 days. The 2-Signal Rule suppresses the alert.`;
  } else if (actionLevel === "YELLOW") {
    explanation = `${uniqueSignalCount} signal type${uniqueSignalCount === 1 ? "" : "s"} total ${score}. Continue automatic monitoring; no advisor alert yet.`;
  } else {
    explanation = "No action threshold is met. Continue comparing activity with this student's personal baseline.";
  }

  return {
    score,
    actionLevel,
    action: ACTION_LEVELS[actionLevel],
    uniqueSignalCount,
    qualifyingSignals,
    windowSignals,
    alertEligible,
    suppressed,
    explanation,
    windowStart: new Date(cutoff).toISOString(),
    windowEnd: new Date(Number(now)).toISOString(),
  };
}

export function getSignalPoints(type) {
  return SIGNAL_TYPES[type]?.points ?? 0;
}
