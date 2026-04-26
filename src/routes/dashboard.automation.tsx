import { createFileRoute } from "@tanstack/react-router";
import { Bot, Shield, AlertTriangle } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from "recharts";
import { ScoreRing } from "@/components/ScoreRing";
import { useDashboardData } from "@/lib/use-dashboard";

export const Route = createFileRoute("/dashboard/automation")({
  head: () => ({ meta: [{ title: "Automation Risk — SkillBridge AI" }] }),
  component: AutomationPage,
});

function AutomationPage() {
  const ctx = useDashboardData();
  if (!ctx) return null;
  const { data } = ctx;
  const a = data.automation;

  return (
    <div className="space-y-8 max-w-6xl">
      <header className="space-y-2">
        <p className="text-xs uppercase tracking-widest text-[var(--neon-cyan)] flex items-center gap-2"><Bot className="w-4 h-4" /> Automation Risk</p>
        <h1 className="text-4xl font-bold">How <span className="text-gradient">future-proof</span> is your role?</h1>
        <p className="text-muted-foreground max-w-2xl">A 5-year resilience outlook for {a.role || "your current role"}, weighted by your skill shield and AI fluency.</p>
      </header>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="glass-glow rounded-2xl p-6 flex items-center gap-6">
          <ScoreRing value={a.riskScore} label="5-yr risk" color={a.riskScore > 50 ? "oklch(0.7 0.25 25)" : "oklch(0.78 0.18 220)"} size={140} />
          <div>
            <p className="text-sm text-muted-foreground mb-1">Verdict</p>
            <p className="text-xl font-semibold">
              {a.riskScore < 25 ? "Highly resilient" : a.riskScore < 50 ? "Stable, watch trends" : "Reposition recommended"}
            </p>
            <p className="text-xs text-muted-foreground mt-2 max-w-xs">Lower = safer. Score reflects your role baseline minus your skill shield.</p>
          </div>
        </div>

        <div className="glass rounded-2xl p-6">
          <h3 className="font-semibold mb-3">5-year trend</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={a.trend}>
              <defs>
                <linearGradient id="riskGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="oklch(0.7 0.25 25)" stopOpacity={0.6} />
                  <stop offset="100%" stopColor="oklch(0.7 0.25 25)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" />
              <XAxis dataKey="year" stroke="var(--color-muted-foreground)" fontSize={11} />
              <YAxis stroke="var(--color-muted-foreground)" fontSize={11} />
              <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 12 }} />
              <Area type="monotone" dataKey="risk" stroke="oklch(0.7 0.25 25)" strokeWidth={2} fill="url(#riskGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <Block icon={AlertTriangle} title="Tasks likely automated" color="oklch(0.7 0.25 25)" items={a.replaceable} />
        <Block icon={Shield} title="Human strengths that stay valuable" color="oklch(0.78 0.18 220)" items={a.safe} />
        <Block icon={Bot} title="Skills that reduce your risk" color="oklch(0.65 0.25 300)" items={a.reducingSkills} />
      </div>

      {a.saferRoles.length > 0 && (
        <div className="glass-glow rounded-2xl p-6">
          <h3 className="font-semibold mb-3">Safer aligned roles you can grow into</h3>
          <div className="flex flex-wrap gap-2">
            {a.saferRoles.map((r) => (
              <span key={r} className="px-3 py-1.5 rounded-xl text-sm glass border border-[var(--neon-cyan)]/40 text-[var(--neon-cyan)]">{r}</span>
            ))}
          </div>
          <p className="text-xs text-muted-foreground mt-3">Built on your existing strengths — no full reset required.</p>
        </div>
      )}
    </div>
  );
}

function Block({ icon: Icon, title, items, color }: { icon: typeof Bot; title: string; items: string[]; color: string }) {
  return (
    <div className="glass rounded-2xl p-5">
      <div className="flex items-center gap-2 mb-3">
        <Icon className="w-4 h-4" style={{ color }} />
        <h4 className="font-semibold text-sm">{title}</h4>
      </div>
      <ul className="space-y-1.5 text-sm text-muted-foreground">
        {items.map((i) => <li key={i}>· {i}</li>)}
      </ul>
    </div>
  );
}
