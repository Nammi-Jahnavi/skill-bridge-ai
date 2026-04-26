import { createFileRoute } from "@tanstack/react-router";
import { TrendingUp } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { useDashboardData } from "@/lib/use-dashboard";
import { motion } from "framer-motion";

export const Route = createFileRoute("/dashboard/growth")({
  head: () => ({ meta: [{ title: "Future Growth — SkillBridge AI" }] }),
  component: GrowthPage,
});

function GrowthPage() {
  const ctx = useDashboardData();
  if (!ctx) return null;
  const { data } = ctx;

  return (
    <div className="space-y-8 max-w-6xl">
      <header className="space-y-2">
        <p className="text-xs uppercase tracking-widest text-[var(--neon-cyan)] flex items-center gap-2"><TrendingUp className="w-4 h-4" /> Future Growth</p>
        <h1 className="text-4xl font-bold">Booming opportunities, <span className="text-gradient">aligned to you</span></h1>
        <p className="text-muted-foreground max-w-2xl">Ranked by demand, growth velocity, and your personal readiness score.</p>
      </header>

      <div className="glass-glow rounded-2xl p-6">
        <h3 className="font-semibold mb-4">Demand vs growth across your top opportunities</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data.opportunities}>
            <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" />
            <XAxis dataKey="title" stroke="var(--color-muted-foreground)" fontSize={10} angle={-15} textAnchor="end" height={70} />
            <YAxis stroke="var(--color-muted-foreground)" fontSize={11} />
            <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 12 }} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <Bar dataKey="demand" fill="oklch(0.78 0.18 220)" radius={[8, 8, 0, 0]} />
            <Bar dataKey="growth" fill="oklch(0.65 0.25 300)" radius={[8, 8, 0, 0]} />
            <Bar dataKey="readiness" fill="oklch(0.7 0.25 350)" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {data.opportunities.map((o, i) => (
          <motion.div
            key={o.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="glass rounded-2xl p-5 hover:border-[var(--neon-cyan)]/40 hover:-translate-y-0.5 transition"
          >
            <div className="flex justify-between items-start mb-2">
              <h4 className="font-semibold">{o.title}</h4>
              <span className="text-xs px-2 py-0.5 rounded-full bg-[var(--neon-purple)]/20 text-[var(--neon-purple)]">{o.sector}</span>
            </div>
            <p className="text-xs text-muted-foreground mb-3">{o.why}</p>
            <div className="grid grid-cols-2 gap-2 text-center">
              <Stat label="Demand" value={o.demand} accent />
              <Stat label="Growth" value={o.growth} />
              <Stat label="Readiness" value={o.readiness} accent />
              <Stat label="Hiring" value={Math.round((o.demand + o.growth) / 2)} />
            </div>
            <p className="text-xs text-muted-foreground mt-3">Salary: ${o.salaryMinK}k–${o.salaryMaxK}k · ~{o.unlockMonths}mo</p>
          </motion.div>
        ))}
      </div>

      {data.topIndustries.length > 0 && (
        <section className="glass-glow rounded-2xl p-6">
          <h3 className="font-semibold text-lg mb-1">Top industries hiring for your profile</h3>
          <p className="text-xs text-muted-foreground mb-4">Weighted by sector hiring momentum, demand, and your fit score.</p>
          <div className="space-y-3">
            {data.topIndustries.map((s, idx) => (
              <div key={s.sector} className="flex items-center gap-3">
                <div className="w-6 text-xs text-muted-foreground">#{idx + 1}</div>
                <div className="flex-1">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium">{s.sector}</span>
                    <span className="text-[var(--neon-cyan)] font-semibold">{s.score}</span>
                  </div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${s.score}%` }}
                      transition={{ duration: 0.9, delay: idx * 0.08 }}
                      className="h-full bg-gradient-to-r from-[var(--neon-cyan)] to-[var(--neon-purple)]"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: number; accent?: boolean }) {
  return (
    <div className="glass rounded-lg py-2">
      <div className={`text-lg font-bold ${accent ? "text-[var(--neon-cyan)]" : "text-[var(--neon-purple)]"}`}>{value}%</div>
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
    </div>
  );
}
