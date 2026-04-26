import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowRight, Brain, GitBranch, TrendingUp, Sparkles, Bot, BarChart3 } from "lucide-react";
import { Navbar } from "@/components/Navbar";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SkillBridge AI — Build Your Future" },
      { name: "description", content: "Connect your current skills to tomorrow's fastest-growing opportunities with AI-powered career intelligence." },
      { property: "og:title", content: "SkillBridge AI — Career Growth Intelligence" },
      { property: "og:description", content: "Connect your current skills to tomorrow's fastest-growing opportunities." },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <div className="min-h-screen relative overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-40 pointer-events-none" />
      <Navbar />

      {/* Hero */}
      <section className="relative pt-32 pb-20 px-6">
        <div className="max-w-5xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-xs text-muted-foreground mb-6"
          >
            <Sparkles className="w-3 h-3 text-[var(--neon-cyan)]" />
            AI-powered growth intelligence platform
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-7xl font-bold tracking-tight mb-6"
          >
            Build Your Future with{" "}
            <span className="text-gradient">SkillBridge AI</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10"
          >
            Connect your current skills to tomorrow's fastest-growing opportunities. Real intelligence, not job listings.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex items-center justify-center gap-4"
          >
            <Link
              to="/signup"
              className="group inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[var(--neon-cyan)] to-[var(--neon-purple)] text-background font-semibold shadow-[var(--shadow-glow)] hover:scale-105 transition"
            >
              Get Started <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
            </Link>
            <Link
              to="/login"
              className="px-6 py-3 rounded-xl glass border border-border hover:border-[var(--neon-cyan)]/50 transition"
            >
              View Demo
            </Link>
          </motion.div>
        </div>

        {/* Floating preview card */}
        <motion.div
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="max-w-4xl mx-auto mt-20 glass-glow rounded-3xl p-8"
        >
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { label: "Match", value: "92%", color: "var(--neon-cyan)" },
              { label: "Growth", value: "88%", color: "var(--neon-purple)" },
              { label: "Demand", value: "94%", color: "var(--neon-cyan)" },
              { label: "Readiness", value: "76%", color: "var(--neon-purple)" },
            ].map((s) => (
              <div key={s.label} className="text-center">
                <div className="text-3xl font-bold" style={{ color: s.color }}>{s.value}</div>
                <div className="text-xs uppercase tracking-wider text-muted-foreground mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-4">Six intelligence modules</h2>
          <p className="text-center text-muted-foreground mb-12">Beyond job boards — strategic insights for your career trajectory.</p>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: GitBranch, title: "Skill → Career Bridge", desc: "See how today's skills map to tomorrow's roles." },
              { icon: Bot, title: "Automation Risk", desc: "Know what's safe and what's at risk in your role." },
              { icon: TrendingUp, title: "Future Growth", desc: "Personalized growth opportunities ranked by fit." },
              { icon: Brain, title: "Skill Intelligence", desc: "Strengths, gaps, and confidence calibration." },
              { icon: BarChart3, title: "Market Trends", desc: "Live sector heatmap across high-growth industries." },
              { icon: Sparkles, title: "Career Roadmap", desc: "A staged progression plan tailored to you." },
            ].map((f) => (
              <div key={f.title} className="glass rounded-2xl p-6 hover:border-[var(--neon-cyan)]/40 transition">
                <f.icon className="w-8 h-8 text-[var(--neon-cyan)] mb-4" />
                <h3 className="font-semibold text-lg mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="py-10 px-6 text-center text-xs text-muted-foreground border-t border-border/50">
        © {new Date().getFullYear()} SkillBridge AI — Growth intelligence platform
      </footer>
    </div>
  );
}
