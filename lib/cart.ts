"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

// What the cart stores: only the product id and how many. Names and prices
// are always looked up from the product data, so a saved price can't go stale.
export type CartLine = { id: string; qty: number };

const STORAGE_KEY = "pub-cart-v1";
const MAX_QTY = 99;
const EMPTY = "[]";

const listeners = new Set<() => void>();

// Fallback for browsers that block localStorage (e.g. some private modes)
let memoryRaw = EMPTY;

function readRaw(): string {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? EMPTY;
  } catch {
    return memoryRaw;
  }
}

function parse(raw: string): CartLine[] {
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];

    const lines: CartLine[] = [];
    for (const item of data) {
      if (
        item &&
        typeof item === "object" &&
        typeof (item as CartLine).id === "string" &&
        Number.isInteger((item as CartLine).qty) &&
        (item as CartLine).qty > 0
      ) {
        lines.push({
          id: (item as CartLine).id,
          qty: Math.min((item as CartLine).qty, MAX_QTY),
        });
      }
    }
    return lines;
  } catch {
    return [];
  }
}

function write(lines: CartLine[]) {
  const raw = JSON.stringify(lines);
  memoryRaw = raw;
  try {
    window.localStorage.setItem(STORAGE_KEY, raw);
  } catch {
    // Storage blocked or full: the in-memory copy still works for this visit
  }
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  // Fires when another browser tab changes the cart
  window.addEventListener("storage", notify);
  return () => {
    listeners.delete(notify);
    window.removeEventListener("storage", notify);
  };
}

export function useCart() {
  // The server (and the first render) always sees an empty cart, so the
  // page matches what the server sent. The real cart appears right after.
  const raw = useSyncExternalStore(subscribe, readRaw, () => EMPTY);
  const lines = useMemo(() => parse(raw), [raw]);

  const count = useMemo(
    () => lines.reduce((total, line) => total + line.qty, 0),
    [lines]
  );

  const getQty = useCallback(
    (id: string) => lines.find((line) => line.id === id)?.qty ?? 0,
    [lines]
  );

  const setQty = useCallback((id: string, qty: number) => {
    const safe = Math.max(0, Math.min(MAX_QTY, Math.floor(qty)));
    const current = parse(readRaw()).filter((line) => line.id !== id);
    write(safe > 0 ? [...current, { id, qty: safe }] : current);
  }, []);

  const add = useCallback(
    (id: string) => {
      const existing = parse(readRaw()).find((line) => line.id === id);
      setQty(id, (existing?.qty ?? 0) + 1);
    },
    [setQty]
  );

  const remove = useCallback((id: string) => setQty(id, 0), [setQty]);

  const clear = useCallback(() => write([]), []);

  return { lines, count, getQty, add, setQty, remove, clear };
}