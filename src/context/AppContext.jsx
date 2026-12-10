import { useCallback, useEffect, useMemo, useReducer, useState } from "react";
import { appReducer, createInitialState } from "../utils/workflowUtils";
import { AppContext } from "./appContextStore";

const STORAGE_KEY = "campuspulse-demo-v1";
function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return createInitialState();
    const parsed = JSON.parse(saved);
    if (Array.isArray(parsed.students) && Array.isArray(parsed.tasks) && Array.isArray(parsed.activity)) {
      return { ...parsed, demoDateLabel: new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date()) };
    }
  } catch {
    // A malformed demo save should not prevent the prototype from opening.
  }
  return createInitialState();
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, undefined, loadState);
  const [notice, setNotice] = useState(null);
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* local persistence is best effort */ }
  }, [state]);
  const notify = useCallback((message, severity = "success") => setNotice({ message, severity, key: Date.now() }), []);
  const dismissNotice = useCallback(() => setNotice(null), []);
  const value = useMemo(() => ({ state, dispatch, notify, notice, dismissNotice }), [state, dispatch, notify, notice, dismissNotice]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

