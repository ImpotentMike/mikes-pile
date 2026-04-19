"use client";

import { useState, useRef, useCallback } from "react";

interface ToastState {
  show: boolean;
  text: string;
}

export function useToast() {
  const [toast, setToast] = useState<ToastState>({ show: false, text: "" });
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((text: string) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setToast({ show: true, text });
    timerRef.current = setTimeout(() => setToast((t) => ({ ...t, show: false })), 2400);
  }, []);

  return { toast, showToast };
}
