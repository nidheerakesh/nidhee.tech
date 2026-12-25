export type Side = "sweet" | "dark";
export const SIDE_KEY = "side";

export function readSide(storage: Pick<Storage, "getItem"> | null): Side {
  try {
    return storage?.getItem(SIDE_KEY) === "dark" ? "dark" : "sweet";
  } catch {
    return "sweet";
  }
}

export function saveSide(storage: Pick<Storage, "setItem"> | null, side: Side): void {
  try {
    storage?.setItem(SIDE_KEY, side);
  } catch {
    // Storage is blocked or full. The choice still holds for this visit.
  }
}

/** Runs in <head>, before anything is painted. */
export const sideScript = `try{if(localStorage.getItem("${SIDE_KEY}")==="dark")document.documentElement.dataset.side="dark"}catch{}`;
