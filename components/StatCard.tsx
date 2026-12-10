"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";

type StatCardProps = {
  label: string;
  value: ReactNode;
  icon: ReactNode;
  index?: number;
};

export default function StatCard({
  label,
  value,
  icon,
  index = 0,
}: StatCardProps) {
  return (
    <motion.div
      className="volt-stat h-100"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07 }}
    >
      <div className="volt-stat-icon">
        {icon}
      </div>
      <span>{label}</span>
      <strong>{value}</strong>
    </motion.div>
  );
}