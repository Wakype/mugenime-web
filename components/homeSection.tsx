"use client";

import { motion } from "motion/react";

// --- FADE IN WRAPPER ---
export function FadeInWrapper({
  children,
  delay = 0,
}: Readonly<{
  children: React.ReactNode;
  delay?: number;
}>) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.6, delay, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
