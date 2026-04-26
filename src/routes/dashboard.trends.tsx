import { createFileRoute } from "@tanstack/react-router";
import { Activity, TrendingUp, Flame } from "lucide-react";
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, AreaChart, Area,
} from "recharts";
import { useDashboardData } from "@/lib/use-dashboard";
import { trendTimeline, sectorSparkline, trendHeatmap } from "@/lib/ml-engine";

export const Route = createFileRoute("/dashboard/trends")({
  head: () => ({ meta: [{ title: "Market Trends — SkillBridge AI" }] }),
  component: TrendsPage,
});

const SECTOR_COLORS: Record<string, string> = {
  "AI & Automation": "oklch(0.82 0.18 215)",
  "Cybersecurity": "oklch(0.7 0.22 30)",
  "Cloud": "oklch(0.78 0.16 235)",
  "FinTech": "oklch(0.75 0.2 160)",
  "HealthTech": "oklch(0.72 0.2 180)",
  "Data Analytics": "oklch(0.7 0.22 300)",
  "SaaS": "oklch(0.7 0.22 320)",
  "Creator Economy": "oklch(0.78 0.18 60)",
};

function Sparkline({ data, color, id }: { data: number[]; color: string; id: string }) {
  const points = data.map((v, i) => ({ i, v }));
  const gid = `sp-${id.replace(/[^a-z0-9]/gi, "")}`;
  return (
    <ResponsiveContainer width="100%" height={36}>
      <AreaChart data={points} margin={{ top: 2, right: 0, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id={gid} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.5} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <Area type="monotone" dataKey="v" stroke={color} strokeWidth={1.5} fill={`url(#${gid})`} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

function TrendsPage() {
  const ctx = useDashboardData();
  if (!ctx) return null;
  const trends = ctx.data.trends;
  const timeline = trendTimeline();
  const heat = trendHeatmap();

  const topMomentum = [...trends].sort((a, b) => (b.growth + b.salaryMomentum) - (a.growth + a.salaryMomentum))[0];

  return (
    <div className="space-y-10 max-w-6xl">
      {/* Editorial header */}
      <header className="border-l-2 border-[var(--neon-cyan)]/60 pl-5 space-y-2">
        <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.25em] text-[var(--neon-cyan)]">
          <Activity className="w-3.5 h-3.5" /> Market Pulse · Q{Math.ceil((new Date().getMonth() + 1) / 3)} {new Date().getFullYear()}
        </div>
        <h1 className="text-[2.6rem] leading-[1.05] font-bold tracking-tight">
          Where capital,<br />talent & <span className="text-gradient">momentum</span> are rotating.
        </h1>
        <p className="text-sm text-muted-foreground max-w-xl pt-1">
          Eight sectors, four dimensions, twenty-four months. Composite signals from hiring velocity, comp inflation and stability.
        </p>
      </header>

      {/* Headline sparkline strip */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-px bg-border/40 rounded-2xl overflow-hidden">
        {trends.slice(0, 8).map((t) => {
          const color = SECTOR_COLORS[t.sector] ?? "oklch(0.78 0.18 215)";
          return (
            <div key={t.sector} className="bg-background p-4 hover:bg-muted/30 transition group">
              <div className="flex items-start justify-between mb-1">
                <div className="text-[11px] uppercase tracking-wider text-muted-foreground truncate pr-2">{t.sector}</div>
                <div className="text-[10px] font-mono text-[var(--neon-cyan)]">+{t.growth}%</div>
              </div>
              <div className="text-2xl font-bold tabular-nums">{t.demand}</div>
              <Sparkline data={sectorSparkline(t.sector)} color={color} id={t.sector} />
            </div>
          );
        })}
      </section>

      {/* 24-month demand trajectory */}
      <section className="space-y-4">
        <div className="flex items-end justify-between flex-wrap gap-2">
          <div>
            <h2 className="text-xl font-semibold flex items-center gap-2"><TrendingUp className="w-4 h-4 text-[var(--neon-cyan)]" /> 24-month demand trajectory</h2>
            <p className="text-xs text-muted-foreground mt-1">Smoothed signal blending hiring velocity and demand index per sector.</p>
          </div>
          {topMomentum && (
            <div className="text-[11px] text-muted-foreground">
              Leading momentum · <span className="text-[var(--neon-cyan)] font-semibold">{topMomentum.sector}</span>
            </div>
          )}
        </div>
        <div className="glass rounded-2xl p-5">
          <ResponsiveContainer width="100%" height={320}>
            <LineChart data={timeline} margin={{ top: 8, right: 12, left: -10, bottom: 0 }}>
              <CartesianGrid stroke="var(--color-border)" strokeDasharray="2 4" vertical={false} />
              <XAxis dataKey="label" stroke="var(--color-muted-foreground)" fontSize={10} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--color-muted-foreground)" fontSize={10} tickLine={false} axisLine={false} domain={[40, 110]} />
              <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 12, fontSize: 11 }} />
              <Legend wrapperStyle={{ fontSize: 10 }} iconType="plainline" />
              {trends.map((t) => (
                <Line
                  key={t.sector}
                  type="monotone"
                  dataKey={t.sector}
                  stroke={SECTOR_COLORS[t.sector] ?? "var(--neon-cyan)"}
                  strokeWidth={1.6}
                  dot={false}
                  activeDot={{ r: 3 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Comparison bar — hiring vs salary momentum */}
      <section className="grid lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 glass rounded-2xl p-5">
          <h3 className="font-semibold text-sm mb-1">Hiring vs salary momentum</h3>
          <p className="text-xs text-muted-foreground mb-3">Where comp is rising faster than headcount — leverage zones.</p>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={trends} layout="vertical" margin={{ left: 8 }}>
              <CartesianGrid stroke="var(--color-border)" strokeDasharray="2 4" horizontal={false} />
              <XAxis type="number" stroke="var(--color-muted-foreground)" fontSize={10} tickLine={false} axisLine={false} />
              <YAxis dataKey="sector" type="category" stroke="var(--color-muted-foreground)" fontSize={10} width={110} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 12, fontSize: 11 }} />
              <Legend wrapperStyle={{ fontSize: 10 }} />
              <Bar dataKey="hiring" name="Hiring index" fill="oklch(0.78 0.18 220)" radius={[0, 4, 4, 0]} />
              <Bar dataKey="salaryMomentum" name="Salary momentum" fill="oklch(0.65 0.25 300)" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Heatmap */}
        <div className="lg:col-span-2 glass rounded-2xl p-5">
          <h3 className="font-semibold text-sm flex items-center gap-1.5"><Flame className="w-3.5 h-3.5 text-[var(--neon-purple)]" /> Opportunity heatmap</h3>
          <p className="text-xs text-muted-foreground mb-4">Sector × signal intensity. Darker = hotter.</p>
          <div className="space-y-1">
            <div className="grid grid-cols-[110px_repeat(5,1fr)] gap-1 text-[9px] uppercase tracking-wider text-muted-foreground">
              <div />
              {heat.dims.map((d) => <div key={d} className="text-center">{d}</div>)}
            </div>
            {heat.rows.map((r) => (
              <div key={r.sector} className="grid grid-cols-[110px_repeat(5,1fr)] gap-1 items-center">
                <div className="text-[10px] truncate text-muted-foreground pr-1">{r.sector}</div>
                {r.values.map((v, i) => {
                  const t = Math.max(0, Math.min(1, v / 100));
                  const bg = `color-mix(in oklab, oklch(0.65 0.25 300) ${Math.round((1 - t) * 60)}%, oklch(0.82 0.18 215))`;
                  return (
                    <div
                      key={i}
                      className="h-7 rounded flex items-center justify-center text-[10px] font-mono text-background/90 font-semibold"
                      style={{ background: bg, opacity: 0.35 + t * 0.65 }}
                      title={`${r.sector} · ${heat.dims[i]}: ${v}`}
                    >
                      {v}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Compact sector ledger */}
      <section className="glass rounded-2xl overflow-hidden">
        <div className="grid grid-cols-[1.4fr_repeat(4,1fr)] text-[10px] uppercase tracking-wider text-muted-foreground border-b border-border/60 px-5 py-3">
          <div>Sector</div><div>Demand</div><div>Hiring</div><div>Salary Δ</div><div>Stability</div>
        </div>
        {trends.map((t) => (
          <div key={t.sector} className="grid grid-cols-[1.4fr_repeat(4,1fr)] items-center px-5 py-3 border-b border-border/30 last:border-0 hover:bg-muted/20 transition text-sm">
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-6 rounded-full" style={{ background: SECTOR_COLORS[t.sector] }} />
              <span className="font-medium">{t.sector}</span>
            </div>
            <div className="tabular-nums">{t.demand}</div>
            <div className="tabular-nums">{t.hiring}</div>
            <div className="tabular-nums text-[var(--neon-cyan)]">+{t.salaryMomentum}%</div>
            <div className="tabular-nums">{t.stability}</div>
          </div>
        ))}
      </section>
    </div>
  );
}
