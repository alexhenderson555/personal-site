"use client";

import { motion } from "framer-motion";

interface BentoCardProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

export const BentoCard = ({ children, className = "", delay = 0 }: BentoCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: "easeOut" }}
      className={`
        bg-surface border border-border rounded-xl p-6
        dot-pattern
        hover:border-border-hover transition-colors duration-200
        ${className}
      `}
    >
      {children}
    </motion.div>
  );
};
