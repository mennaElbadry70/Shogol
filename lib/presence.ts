"use client";

import { useSyncExternalStore } from "react";

// ids of the users who have the site open right now (the green dot on avatars)
let online: ReadonlySet<string> = new Set();
const listeners = new Set<() => void>();
const empty: ReadonlySet<string> = new Set();

export function setOnline(ids: string[]) {
  online = new Set(ids);
  listeners.forEach((l) => l());
}

export function useOnline() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => online,
    () => empty,
  );
}
