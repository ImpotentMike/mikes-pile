"use client";

import { useEffect, useRef } from "react";

export function useKeyboard(handlers: Record<string, () => void>) {
  // Keep the latest handlers in a ref so the single window listener never
  // closes over stale state (e.g. esc reading first-render modal flags).
  const handlersRef = useRef(handlers);
  useEffect(() => {
    handlersRef.current = handlers;
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        handlersRef.current["cmd+k"]?.();
      }
      if (e.key === "Escape") {
        handlersRef.current["esc"]?.();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
}
