import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowRight, GitBranch, Target, TrendingUp, Map, Sparkles, Activity } from "lucide-react";
import { ScoreRing } from "@/components/ScoreRing";
import { useDashboardData } from "@/lib/use-dashboard";
import {
  AreaChart, Area, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip,
} from "recharts";

export const Route = createFileRoute("/dashboard/")({
  head: () => ({ meta: [{ title: "Overview — SkillBridge AI" }] }),
  component: Overview,
});

// Premium chart palette — controlled, minimal
const C = {
  primary: "oklch(0.78 0.16 220)",   // cyan
  secondary: "oklch(0.62 0.18 295)", // muted purple
  grid: "color-mix(in oklab, white 8%, transparent)",
  axis: "color-mix(in oklab, white 45%, transparent)",
};

function Overview() {
  const ctx = useDashboardData();
  if (!ctx) return null;
  const { user, data } = ctx;
  const top = data.opportunities[0];
  const gaps = data.skillGap.slice(0, 3);

  // Mini trajectory for top sector (12 months)
  const series = Array.from({ length: 12 }, (_, i) => {
    const t = i / 11;
    const lift = top.growth * (0.35 + 0.65 / (1 + Math.exp(-6 * (t - 0.5))));
    return { m: `M${i + 1}`, v: Math.round(top.demand - top.growth * 0.35 + lift) };
  });

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <motion.header initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.3em] text-[var(--neon-cyan)]">Welcome back</p>
          <h1 className="text-3xl md:text-4xl font-bold leading-tight mt-1">
            Hi {user.name.split(" ")[0]}, <span className="text-gradient">your snapshot</span>
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            <span className="capitalize">{data.tier}</span> stage
            {user.role ? <> · {user.role}</> : null}
            {user.industry ? <> · {user.industry}</> : null}
          </p>
        </div>
        <Link to="/dashboard/skill-bridge" className="inline-flex items-center gap-2 text-sm px-4 py-2 rounded-full glass border border-[var(--neon-cyan)]/30 text-[var(--neon-cyan)] hover:border-[var(--neon-cyan)]/60 transition">
          Open Skill Bridge <ArrowRight className="w-4 h-4" />
        </Link>
      </motion.header>

      {/* Quick scores */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <ScoreCard label="Profile strength" value={data.strength} hint={data.tier} />
        <ScoreCard label="Best fit" value={top.match} hint={top.title} />
        <ScoreCard label="Demand" value={top.demand} hint={top.sector} accent="secondary" />
        <ScoreCard label="Readiness" value={top.readiness} hint={`~${top.unlockMonths}mo to unlock`} />
      </section>

      {/* Snapshot + mini trajectory */}
      <section className="grid lg:grid-cols-5 gap-4">
        <div className="glass rounded-2xl p-5 lg:col-span-2 flex flex-col justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.3em] text-[var(--neon-cyan)]">Best next move</p>
            <h3 className="text-xl font-semibold mt-1">{top.title}</h3>
            <p className="text-xs text-muted-foreground mt-1">{top.sector} · {top.difficulty} · ${top.salaryMinK}–{top.salaryMaxK}k</p>
          </div>
          <div className="flex items-center gap-4 mt-4">
            <ScoreRing value={top.match} label="Fit" color={C.primary} size={84} />
            <ScoreRing value={top.readiness} label="Ready" color={C.secondary} size={84} />
          </div>
          <Link to="/dashboard/skill-bridge" className="text-xs text-[var(--neon-cyan)] hover:underline mt-4 inline-flex items-center gap-1">
            See full recommendation <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="glass rounded-2xl p-5 lg:col-span-3">
          <div className="flex items-baseline justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-[0.3em] text-[var(--neon-purple)]">12-month trajectory</p>
              <h3 className="font-semibold mt-0.5">{top.sector} demand</h3>
            </div>
            <span className="text-[11px] text-muted-foreground inline-flex items-center gap-1">
              <Activity className="w-3 h-3" /> +{top.growth}% growth signal
            </span>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={series} margin={{ top: 10, right: 8, bottom: 0, left: -16 }}>
              <defs>
                <linearGradient id="ovArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={C.primary} stopOpacity={0.45} />
                  <stop offset="100%" stopColor={C.primary} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke={C.grid} strokeDasharray="2 4" vertical={false} />
              <XAxis dataKey="m" stroke={C.axis} fontSize={10} tickLine={false} axisLine={false} />
              <YAxis stroke={C.axis} fontSize={10} tickLine={false} axisLine={false} width={30} />
              <Tooltip cursor={{ stroke: C.primary, strokeOpacity: 0.25 }} contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 12, fontSize: 12 }} />
              <Area type="monotone" dataKey="v" stroke={C.primary} strokeWidth={2} fill="url(#ovArea)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Recent insights — compact */}
      <section className="grid md:grid-cols-3 gap-3">
        {gaps.length > 0 && (
          <div className="glass rounded-2xl p-5">
            <p className="text-[11px] uppercase tracking-[0.3em] text-[var(--neon-purple)] flex items-center gap-2"><Target className="w-3 h-3" /> Top gap</p>
            <h4 className="font-semibold mt-1 capitalize">{gaps[0].skill}</h4>
            <p className="text-xs text-muted-foreground mt-1">Unlocks {gaps[0].unlocks.length} role{gaps[0].unlocks.length !== 1 ? "s" : ""} · {gaps[0].effort}</p>
            <div className="h-1.5 rounded-full bg-white/5 overflow-hidden mt-3">
              <div className="h-full rounded-full" style={{ width: `${gaps[0].impact}%`, background: `linear-gradient(90deg, ${C.primary}, ${C.secondary})` }} />
            </div>
          </div>
        )}
        <div className="glass rounded-2xl p-5">
          <p className="text-[11px] uppercase tracking-[0.3em] text-[var(--neon-cyan)] flex items-center gap-2"><TrendingUp className="w-3 h-3" /> Market signal</p>
          <h4 className="font-semibold mt-1">{top.sector}</h4>
          <p className="text-xs text-muted-foreground mt-1">{top.reasons.demand}</p>
        </div>
        <div className="glass rounded-2xl p-5">
          <p className="text-[11px] uppercase tracking-[0.3em] text-[var(--neon-purple)] flex items-center gap-2"><Sparkles className="w-3 h-3" /> AI insight</p>
          <h4 className="font-semibold mt-1">{data.ai.headline}</h4>
          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{data.ai.body}</p>
        </div>
      </section>

      {/* Module shortcuts */}
      <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <Shortcut to="/dashboard/skill-bridge" icon={<GitBranch className="w-4 h-4" />} label="Skill Bridge" hint="Best role + gaps" />
        <Shortcut to="/dashboard/roadmap" icon={<Map className="w-4 h-4" />} label="Career Progression" hint="Realistic ladder" />
        <Shortcut to="/dashboard/trends" icon={<TrendingUp className="w-4 h-4" />} label="Market Trends" hint="Demand signals" />
        <Shortcut to="/dashboard/intelligence" icon={<Target className="w-4 h-4" />} label="Intelligence" hint="Skill graph" />
      </section>
    </div>
  );
}

function ScoreCard({ label, value, hint, accent = "primary" }: { label: string; value: number; hint?: string; accent?: "primary" | "secondary" }) {
  const color = accent === "primary" ? C.primary : C.secondary;
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-2xl p-4">
      <p className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">{label}</p>
      <div className="flex items-end justify-between mt-2">
        <div className="text-3xl font-bold" style={{ color }}>{value}<span className="text-sm text-muted-foreground font-normal">/100</span></div>
      </div>
      {hint && <p className="text-[11px] text-muted-foreground mt-1 truncate capitalize">{hint}</p>}
      <div className="h-1 rounded-full bg-white/5 overflow-hidden mt-3">
        <div className="h-full rounded-full" style={{ width: `${value}%`, background: `linear-gradient(90deg, ${color}, ${C.secondary})` }} />
      </div>
    </motion.div>
  );
}

function Shortcut({ to, icon, label, hint }: { to: string; icon: React.ReactNode; label: string; hint: string }) {
  return (
    <Link to={to} className="glass rounded-2xl p-4 flex items-center gap-3 hover:border-[var(--neon-cyan)]/40 transition group">
      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[var(--neon-cyan)]/15 to-[var(--neon-purple)]/15 border border-white/10 flex items-center justify-center text-[var(--neon-cyan)]">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium">{label}</div>
        <div className="text-[11px] text-muted-foreground truncate">{hint}</div>
      </div>
      <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-[var(--neon-cyan)] transition" />
    </Link>
  );
}
