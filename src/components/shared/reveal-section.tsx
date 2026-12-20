"use client";

import { motion, useReducedMotion } from "framer-motion";

interface RevealItemProps {
  children: React.ReactNode;
  className?: string;
  /** Zero-based index used to compute a capped stagger delay. */
  index?: number;
}

/**
 * A single cascading item. Computes its own staggered delay from `index`.
 * Use several of these inside a normal grid to create a cascade on scroll.
 */
export function RevealCard({
  children,
  className,
  index = 0,
}: RevealItemProps) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{
        duration: 0.4,
        ease: "easeOut",
        delay: Math.min(index * 0.06, 0.36),
      }}
    >
      {children}
    </motion.div>
  );
}
