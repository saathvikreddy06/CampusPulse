import { useContext } from "react";
import { AppContext } from "./appContextStore";

export function useAppState() {
  const value = useContext(AppContext);
  if (!value) throw new Error("useAppState must be used inside AppProvider");
  return value;
}
