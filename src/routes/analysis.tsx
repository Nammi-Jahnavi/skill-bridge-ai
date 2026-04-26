import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles } from "lucide-react";

export const Route = createFileRoute("/analysis")({
  head: () => ({ meta: [{ title: "Analyzing — SkillBridge AI" }] }),
  component: Analysis,
});

const STEPS = [
  "Reading your profile…",
  "Matching market trends…",
  "Detecting hidden strengths…",
  "Building your roadmap…",
];

function Analysis() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setStep((s) => {
        if (s >= STEPS.length - 1) {
          clearInterval(interval);
          setTimeout(() => navigate({ to: "/dashboard" }), 800);
          return s;
        }
        return s + 1;
      });
    }, 900);
    return () => clearInterval(interval);
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="text-center max-w-md">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
          className="w-24 h-24 mx-auto mb-8 rounded-full bg-gradient-to-br from-[var(--neon-cyan)] to-[var(--neon-purple)] flex items-center justify-center shadow-[var(--shadow-glow)]"
        >
          <Sparkles className="w-10 h-10 text-background" />
        </motion.div>
        <h1 className="text-3xl font-bold mb-8 text-gradient">Analyzing profile</h1>
        <div className="space-y-3 text-left">
          {STEPS.map((s, i) => (
            <AnimatePresence key={i}>
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: i <= step ? 1 : 0.3, x: 0 }}
                className={`flex items-center gap-3 px-4 py-2 rounded-lg ${i <= step ? "glass-glow" : "glass"}`}
              >
                <div className={`w-2 h-2 rounded-full ${i < step ? "bg-[var(--neon-cyan)]" : i === step ? "bg-[var(--neon-cyan)] animate-pulse" : "bg-muted"}`} />
                <span className="text-sm">{s}</span>
              </motion.div>
            </AnimatePresence>
          ))}
        </div>
      </div>
    </div>
  );
}
