"use client";

import { motion, AnimatePresence } from "motion/react";
import { CheckCircle2 } from "lucide-react";

type ToastProps = {
  message: string;
};

export default function Toast({ message }: ToastProps) {
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          className="volt-toast d-flex align-items-center gap-2"
          role="status"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
        >
          <CheckCircle2 size={20} />
          {message}
        </motion.div>
      )}
    </AnimatePresence>
  );
}