const HOUR_MS = 60 * 60 * 1000;

export function getSlaState(task, now = Date.now()) {
  if (!task) return { label: "No active task", overdue: false, dueSoon: false, remaining: null };
  if (task.closedAt) return { label: "Closed", overdue: false, dueSoon: false, remaining: 0 };
  const remaining = new Date(task.deadlineAt).getTime() - now;
  if (remaining <= 0) return { label: "Overdue", overdue: true, dueSoon: false, remaining };
  const dueSoon = remaining <= 12 * HOUR_MS;
  const hours = Math.floor(remaining / HOUR_MS);
  const minutes = Math.floor((remaining % HOUR_MS) / 60000);
  return { label: `${hours}h ${String(minutes).padStart(2, "0")}m left`, overdue: false, dueSoon, remaining };
}
