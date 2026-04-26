import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export function IconCard({
  icon: Icon,
  title,
  children,
  glow = false,
}: {
  icon: LucideIcon;
  title: string;
  children: ReactNode;
  glow?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={`${glow ? "glass-glow" : "glass"} rounded-2xl p-6`}
    >
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--neon-cyan)]/20 to-[var(--neon-purple)]/20 flex items-center justify-center border border-[var(--neon-cyan)]/30">
          <Icon className="w-5 h-5 text-[var(--neon-cyan)]" />
        </div>
        <h3 className="font-semibold text-lg">{title}</h3>
      </div>
      {children}
    </motion.div>
  );
}
