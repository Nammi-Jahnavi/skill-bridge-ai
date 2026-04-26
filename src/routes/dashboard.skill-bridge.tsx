import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { GitBranch, Trophy, Target, TrendingUp, Sparkles, Lightbulb, Clock, Gauge, Zap } from "lucide-react";
import { ScoreRing } from "@/components/ScoreRing";
import { useDashboardData } from "@/lib/use-dashboard";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area, LineChart, Line,
} from "recharts";

export const Route = createFileRoute("/dashboard/skill-bridge")({
  head: () => ({ meta: [{ title: "Skill Bridge — SkillBridge AI" }] }),
  component: SkillBridgePage,
});

// Premium minimal chart palette
const C = {
  primary: "oklch(0.78 0.16 220)",   // cyan
  secondary: "oklch(0.62 0.18 295)", // muted purple
  muted: "oklch(0.55 0.02 260)",     // slate gray
  success: "oklch(0.72 0.16 155)",   // emerald
  warn: "oklch(0.78 0.15 75)",       // amber
  grid: "color-mix(in oklab, white 8%, transparent)",
  axis: "color-mix(in oklab, white 45%, transparent)",
};

function SkillBridgePage() {
  const ctx = useDashboardData();
  if (!ctx) return null;
  const { user, data } = ctx;

  const top = data.opportunities[0];
  const alts = data.opportunities.slice(1, 5);
  const gaps = data.skillGap.slice(0, 6);
  const ai = data.ai;

  // Demand comparison across top 5
  const demandData = data.opportunities.map((o) => ({
    name: o.title.length > 16 ? o.title.slice(0, 14) + "…" : o.title,
    Demand: o.demand,
    Readiness: o.readiness,
  }));

  // 12-month growth trajectory for top role's sector
  const growthSeries = Array.from({ length: 12 }, (_, i) => {
    const t = i / 11;
    const lift = top.growth * (0.35 + 0.65 / (1 + Math.exp(-6 * (t - 0.5))));
    return { m: `M${i + 1}`, v: Math.round(top.demand - top.growth * 0.35 + lift) };
  });

  // Readiness vs Demand scatter-style line
  const rvd = data.opportunities.map((o) => ({
    name: o.title.length > 14 ? o.title.slice(0, 12) + "…" : o.title,
    Readiness: o.readiness, Demand: o.demand,
  }));

  // Transferable strengths from user skills + top role's reusable
  const transferable = Array.from(new Set([
    ...top.reusable,
    ...user.skills.filter((s) => s.level >= 6).slice(0, 5).map((s) => s.name),
  ])).slice(0, 6);

  return (
    <div className="space-y-12 max-w-6xl">
      {/* Header */}
      <header className="space-y-2">
        <p className="text-[11px] uppercase tracking-[0.3em] text-[var(--neon-cyan)] flex items-center gap-2">
          <GitBranch className="w-3.5 h-3.5" /> Skill → Career Bridge
        </p>
        <h1 className="text-4xl font-bold leading-tight">
          Your <span className="text-gradient">smartest next opportunity</span>
        </h1>
        <p className="text-sm text-muted-foreground max-w-2xl">
          Built from your role, skills, confidence, interests, and live market signals.
        </p>
      </header>

      {/* SECTION 1 — HERO BEST OPPORTUNITY */}
      <motion.section
        initial={{ opacity: 0, scale: 0.99 }} animate={{ opacity: 1, scale: 1 }}
        className="glass-glow rounded-3xl p-7 md:p-9 relative overflow-hidden"
      >
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[var(--neon-cyan)]/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-[var(--neon-purple)]/10 blur-3xl pointer-events-none" />

        <div className="relative grid lg:grid-cols-[1.4fr_1fr] gap-8 items-center">
          <div>
            <p className="text-[11px] uppercase tracking-[0.3em] text-[var(--neon-cyan)] flex items-center gap-2 mb-3">
              <Trophy className="w-3.5 h-3.5" /> Best-fit future opportunity
            </p>
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-3">{top.title}</h2>
            <p className="text-muted-foreground leading-relaxed max-w-xl">
              Your {(top.reusable.slice(0, 2).join(" + ") || user.role || "current strengths")}
              {" "}align well with {top.sector} opportunities growing rapidly in the market.
              {top.missing.length ? <> Closest unlock is adding <span className="text-foreground">{top.missing.slice(0, 2).join(" & ")}</span>.</> : null}
            </p>

            <div className="flex flex-wrap gap-2 mt-5 text-xs">
              <span className="px-3 py-1.5 rounded-full glass border border-[var(--neon-cyan)]/30 text-[var(--neon-cyan)] flex items-center gap-1.5">
                <Clock className="w-3 h-3" /> ~{top.unlockMonths} months
              </span>
              <span className="px-3 py-1.5 rounded-full glass border border-white/10 inline-flex items-center gap-1.5">
                <Gauge className="w-3 h-3" /> {top.difficulty}
              </span>
              <span className="px-3 py-1.5 rounded-full glass border border-[var(--neon-purple)]/30 text-[var(--neon-purple)]">
                ${top.salaryMinK}k–${top.salaryMaxK}k
              </span>
              <span className="px-3 py-1.5 rounded-full glass border border-white/10 text-muted-foreground">{top.sector}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 justify-items-center">
            <ScoreRing value={top.match} label="Fit" color={C.primary} size={108} />
            <ScoreRing value={top.demand} label="Demand" color={C.secondary} size={108} />
            <ScoreRing value={top.growth} label="Growth" color={C.success} size={108} />
            <ScoreRing value={top.readiness} label="Readiness" color={C.primary} size={108} />
          </div>
        </div>
      </motion.section>

      {/* SECTION 2 — MISSING SKILLS */}
      <section className="space-y-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.3em] text-[var(--neon-purple)] flex items-center gap-2">
            <Target className="w-3.5 h-3.5" /> Skills that unlock {top.title}
          </p>
          <h3 className="text-2xl font-semibold mt-1">Missing skills · prioritized</h3>
        </div>

        {gaps.length === 0 ? (
          <div className="glass rounded-2xl p-5 text-sm text-muted-foreground">
            You already cover the core skills. Focus on shipping work that signals your level.
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {gaps.map((g, i) => {
              const priority = i === 0 ? "Highest" : i < 3 ? "High" : "Medium";
              const time = g.effort === "Quick win" ? "~2–4 weeks" : g.effort === "Moderate" ? "~1–2 months" : "~3+ months";
              const tone = i === 0 ? C.primary : i < 3 ? C.secondary : C.muted;
              return (
                <motion.div
                  key={g.skill}
                  initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }} transition={{ delay: i * 0.05 }}
                  className="glass rounded-2xl p-5 hover:border-[var(--neon-cyan)]/30 transition"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-semibold capitalize">{g.skill}</h4>
                    <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full" style={{ background: `color-mix(in oklab, ${tone} 16%, transparent)`, color: tone }}>
                      {priority}
                    </span>
                  </div>
                  <div className="mt-3">
                    <div className="flex justify-between text-[11px] text-muted-foreground mb-1">
                      <span>Learning impact</span><span>{g.impact}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${g.impact}%`, background: `linear-gradient(90deg, ${C.primary}, ${C.secondary})` }} />
                    </div>
                  </div>
                  <div className="flex justify-between text-[11px] text-muted-foreground mt-3">
                    <span>{g.effort}</span><span>{time}</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-2 truncate">Unlocks: {g.unlocks.slice(0, 2).join(", ")}</p>
                </motion.div>
              );
            })}
          </div>
        )}
      </section>

      {/* SECTION 3 — DEMAND & OPPORTUNITY CHARTS */}
      <section className="space-y-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.3em] text-[var(--neon-cyan)] flex items-center gap-2">
            <TrendingUp className="w-3.5 h-3.5" /> Market signals
          </p>
          <h3 className="text-2xl font-semibold mt-1">Demand, growth & readiness</h3>
        </div>

        <div className="grid lg:grid-cols-5 gap-4">
          <div className="glass rounded-2xl p-5 lg:col-span-3">
            <p className="text-[11px] uppercase tracking-[0.3em] text-muted-foreground">Demand vs Readiness · top 5 roles</p>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={demandData} margin={{ top: 18, right: 8, bottom: 0, left: -16 }} barCategoryGap={22}>
                <CartesianGrid stroke={C.grid} strokeDasharray="2 4" vertical={false} />
                <XAxis dataKey="name" stroke={C.axis} fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke={C.axis} fontSize={10} tickLine={false} axisLine={false} width={30} />
                <Tooltip cursor={{ fill: "color-mix(in oklab, white 4%, transparent)" }} contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 12, fontSize: 12 }} />
                <Bar dataKey="Demand" fill={C.primary} radius={[6, 6, 0, 0]} maxBarSize={26} />
                <Bar dataKey="Readiness" fill={C.secondary} fillOpacity={0.75} radius={[6, 6, 0, 0]} maxBarSize={26} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="glass rounded-2xl p-5 lg:col-span-2">
            <p className="text-[11px] uppercase tracking-[0.3em] text-muted-foreground">{top.sector} · 12-month trajectory</p>
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={growthSeries} margin={{ top: 18, right: 8, bottom: 0, left: -16 }}>
                <defs>
                  <linearGradient id="sbGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={C.primary} stopOpacity={0.5} />
                    <stop offset="100%" stopColor={C.primary} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke={C.grid} strokeDasharray="2 4" vertical={false} />
                <XAxis dataKey="m" stroke={C.axis} fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke={C.axis} fontSize={10} tickLine={false} axisLine={false} width={30} />
                <Tooltip cursor={{ stroke: C.primary, strokeOpacity: 0.25 }} contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 12, fontSize: 12 }} />
                <Area type="monotone" dataKey="v" stroke={C.primary} strokeWidth={2} fill="url(#sbGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass rounded-2xl p-5">
          <p className="text-[11px] uppercase tracking-[0.3em] text-muted-foreground">Readiness vs Demand · alignment curve</p>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={rvd} margin={{ top: 18, right: 8, bottom: 0, left: -16 }}>
              <CartesianGrid stroke={C.grid} strokeDasharray="2 4" vertical={false} />
              <XAxis dataKey="name" stroke={C.axis} fontSize={10} tickLine={false} axisLine={false} />
              <YAxis stroke={C.axis} fontSize={10} tickLine={false} axisLine={false} width={30} />
              <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 12, fontSize: 12 }} />
              <Line type="monotone" dataKey="Demand" stroke={C.primary} strokeWidth={2} dot={{ r: 3, fill: C.primary }} activeDot={{ r: 5 }} />
              <Line type="monotone" dataKey="Readiness" stroke={C.secondary} strokeWidth={2} dot={{ r: 3, fill: C.secondary }} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* SECTION 4 — ALTERNATIVE STRONG PATHS */}
      <section className="space-y-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.3em] text-[var(--neon-purple)] flex items-center gap-2">
            <Zap className="w-3.5 h-3.5" /> Strong alternatives
          </p>
          <h3 className="text-2xl font-semibold mt-1">4 supporting paths</h3>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {alts.map((o, i) => (
            <motion.div
              key={o.title}
              initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.05 }}
              className="glass rounded-2xl p-5 hover:border-[var(--neon-purple)]/30 transition"
            >
              <p className="text-[10px] uppercase tracking-widest text-[var(--neon-purple)]">{o.sector}</p>
              <h4 className="font-semibold mt-1">{o.title}</h4>
              <div className="flex gap-3 mt-3 text-[11px]">
                <span className="text-muted-foreground"><span className="font-semibold" style={{ color: C.primary }}>{o.match}%</span> fit</span>
                <span className="text-muted-foreground"><span className="font-semibold" style={{ color: C.success }}>{o.growth}%</span> growth</span>
              </div>
              <p className="text-[11px] text-muted-foreground mt-3 line-clamp-3">{o.reasons.transferable}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* SECTION 5 — TRANSFERABLE STRENGTHS */}
      <section className="space-y-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.3em] text-[var(--neon-cyan)] flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5" /> Already in your toolkit
          </p>
          <h3 className="text-2xl font-semibold mt-1">Transferable strengths</h3>
        </div>
        <div className="glass rounded-2xl p-5">
          {transferable.length ? (
            <div className="flex flex-wrap gap-2">
              {transferable.map((s) => (
                <span key={s} className="px-3 py-1.5 rounded-full text-xs capitalize" style={{ background: `color-mix(in oklab, ${C.primary} 14%, transparent)`, color: C.primary, border: `1px solid color-mix(in oklab, ${C.primary} 30%, transparent)` }}>
                  {s}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Add a few skills in your profile to see transferable strengths here.</p>
          )}
        </div>
      </section>

      {/* SECTION 6 — AI INSIGHT (small) */}
      <section className="glass rounded-2xl p-5 border-l-4" style={{ borderColor: ai.relevant ? C.primary : C.muted }}>
        <div className="flex items-start gap-4">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center border border-white/10 shrink-0" style={{ background: `color-mix(in oklab, ${ai.relevant ? C.primary : C.muted} 12%, transparent)` }}>
            <Lightbulb className="w-4 h-4" style={{ color: ai.relevant ? C.primary : C.muted }} />
          </div>
          <div className="space-y-1 flex-1">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">AI insight {ai.relevant ? "" : "· optional"}</p>
            <h4 className="font-semibold">{ai.headline}</h4>
            <p className="text-sm text-muted-foreground max-w-3xl leading-relaxed">{ai.body}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
