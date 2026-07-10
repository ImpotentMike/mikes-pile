"use client";

import { motion, AnimatePresence } from "framer-motion";

interface ToastProps {
  text: string;
  show: boolean;
}

export function Toast({ text, show }: ToastProps) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 20, x: "-50%" }}
          animate={{ opacity: 1, y: 0, x: "-50%" }}
          exit={{ opacity: 0, y: 12, x: "-50%", transition: { duration: 0.18, ease: [0.2, 0.8, 0.2, 1] } }}
          transition={{ duration: 0.25, ease: [0.2, 0.8, 0.2, 1] }}
          className="fixed bottom-7 left-1/2 z-[110] rounded-[12px] border border-white/[0.14] bg-[color:var(--panel)] px-[18px] py-3 text-[13.5px] font-medium shadow-[0_20px_40px_-10px_rgba(0,0,0,0.6)]"
        >
          {text}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
