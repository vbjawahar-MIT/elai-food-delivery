import { useSyncExternalStore } from "react";
import { findDish } from "./menu";
import { emptyState, type State } from "./orders";

/** Everything lives in this browser. There is no server. */
const KEY = "elai";

function load(): State {
  try {
    const saved = { ...emptyState, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") } as State;
    // Dishes can leave the menu between visits.
    const leaf = Object.fromEntries(Object.entries(saved.leaf).filter(([id]) => findDish(id)));
    return { ...saved, leaf };
  } catch {
    return emptyState;
  }
}

let state = load();
const listeners = new Set<() => void>();
const announce = () => listeners.forEach((listener) => listener());

// The kitchen can be open in another tab.
window.addEventListener("storage", (event) => {
  if (event.key !== KEY && event.key !== null) return;
  state = load();
  announce();
});

export const getState = () => state;

export function update(change: (state: State) => State) {
  state = change(state);
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage is blocked or full: the app still works until the tab closes.
  }
  announce();
}

export function useStore() {
  return useSyncExternalStore((listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }, getState);
}
