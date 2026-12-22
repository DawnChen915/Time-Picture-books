"use client";

import { useCallback, useEffect, useState } from "react";

const key = (id: string) => `tpb-chapters-${id}`;

function load(id: string): number[] {
  try {
    const saved = JSON.parse(localStorage.getItem(key(id)) ?? "[]");
    return Array.isArray(saved) ? saved.filter((n) => Number.isInteger(n)) : [];
  } catch {
    return [];
  }
}

/** Which chapters have been read to the end, remembered in this browser. */
export function useReadingProgress(id: string) {
  const [finished, setFinished] = useState<number[]>([]);
  useEffect(() => setFinished(load(id)), [id]);
  const finish = useCallback(
    (chapter: number) => {
      const next = [...new Set([...load(id), chapter])].sort((a, b) => a - b);
      try {
        localStorage.setItem(key(id), JSON.stringify(next));
      } catch {
        // Private mode: reading still works, the place just isn't remembered.
      }
      setFinished(next);
    },
    [id],
  );
  return { finished, finish };
}
