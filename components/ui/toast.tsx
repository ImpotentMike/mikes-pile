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
          initial={{ opacity: 0, y: 20, x: "-50%" }}
          animate={{ opacity: 1, y: 0, x: "-50%" }}
          exit={{ opacity: 0, y: 20, x: "-50%" }}
          transition={{ duration: 0.25, ease: [0.2, 0.8, 0.2, 1] }}
          className="fixed bottom-7 left-1/2 z-[100] flex items-center gap-2.5 rounded-[12px] border border-white/[0.14] bg-[#1A1A1D] px-[18px] py-3 text-[13.5px] font-medium shadow-[0_20px_40px_-10px_rgba(0,0,0,0.6)]"
        >
          <span className="h-2 w-2 rounded-full bg-[#34C77B]" />
          <span>{text}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
