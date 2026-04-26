import { createFileRoute } from "@tanstack/react-router";
import { Route as RouteIcon, TrendingUp, Target, CheckCircle2, Award, Users, Calendar, Compass, Rocket } from "lucide-react";
import { motion } from "framer-motion";
import { useDashboardData } from "@/lib/use-dashboard";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export const Route = createFileRoute("/dashboard/roadmap")({
  head: () => ({ meta: [{ title: "Career Progression — SkillBridge AI" }] }),
  component: RoadmapPage,
});

function RoadmapPage() {
  const ctx = useDashboardData();
  if (!ctx) return null;
  const { user, data } = ctx;
  const roadmap = data.roadmap;
  const plan = data.actionPlan;

  return (
    <div className="space-y-10 max-w-6xl">
      {/* Header */}
      <header className="space-y-2">
        <p className="text-[11px] uppercase tracking-[0.3em] text-[var(--neon-cyan)] flex items-center gap-2">
          <RouteIcon className="w-3.5 h-3.5" /> Career Progression
        </p>
        <h1 className="text-3xl md:text-4xl font-bold leading-tight">
          From <span className="text-foreground">{user.role || "your current role"}</span> to{" "}
          <span className="text-gradient">{roadmap[roadmap.length - 1].stage}</span>
        </h1>
        <p className="text-muted-foreground max-w-2xl text-sm">
          A realistic 5-stage progression mapped to your domain, with what to build, learn, and lead at each step.
        </p>
      </header>

      {/* Salary trajectory */}
      <div className="glass-glow rounded-2xl p-6">
        <div className="flex items-baseline justify-between mb-3">
          <h3 className="font-semibold flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[var(--neon-cyan)]" /> Compensation trajectory ($k)
          </h3>
          <span className="text-[11px] text-muted-foreground">Estimated, US market reference</span>
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={roadmap}>
            <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="label" stroke="var(--color-muted-foreground)" fontSize={10} />
            <YAxis stroke="var(--color-muted-foreground)" fontSize={10} />
            <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 12, fontSize: 12 }} />
            <Line type="monotone" dataKey="salaryK" stroke="oklch(0.78 0.18 220)" strokeWidth={3} dot={{ fill: "oklch(0.65 0.25 300)", r: 6 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Stage timeline */}
      <div className="relative">
        <div className="absolute left-[14px] top-4 bottom-4 w-0.5 bg-gradient-to-b from-[var(--neon-cyan)] via-[var(--neon-purple)] to-[var(--neon-pink)]" />
        <div className="space-y-5">
          {roadmap.map((r, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="relative pl-12"
            >
              <div className="absolute left-0 top-4 w-7 h-7 rounded-full bg-gradient-to-br from-[var(--neon-cyan)] to-[var(--neon-purple)] shadow-[var(--shadow-glow)] flex items-center justify-center text-xs font-bold text-background">
                {i + 1}
              </div>
              <div className="glass rounded-2xl p-6 hover:border-[var(--neon-cyan)]/40 transition">
                <div className="flex justify-between items-baseline flex-wrap gap-2">
                  <div>
                    <h4 className="font-semibold text-lg">{r.stage}</h4>
                    <p className="text-[11px] text-muted-foreground mt-0.5">{r.label}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs px-2 py-1 rounded-full bg-[var(--neon-purple)]/15 text-[var(--neon-purple)] font-semibold">
                      ~${r.salaryK}k
                    </span>
                    <span className="text-[10px] uppercase tracking-wider px-2 py-1 rounded-full bg-white/5 text-muted-foreground">
                      Readiness gap {r.readinessGap}%
                    </span>
                  </div>
                </div>

                <p className="text-sm text-muted-foreground mt-3 italic">{r.skill}</p>

                <div className="grid sm:grid-cols-2 gap-4 mt-5 text-sm">
                  <Block icon={<Target className="w-3.5 h-3.5" />} title="Required skills">
                    <div className="flex flex-wrap gap-1.5">
                      {r.skills.map((s) => (
                        <span key={s} className="text-[11px] px-2 py-0.5 rounded-full bg-[var(--neon-cyan)]/10 text-[var(--neon-cyan)] border border-[var(--neon-cyan)]/20">
                          {s}
                        </span>
                      ))}
                    </div>
                  </Block>
                  <Block icon={<CheckCircle2 className="w-3.5 h-3.5" />} title="Achieve first">
                    <p className="text-[13px] text-muted-foreground">{r.achieve}</p>
                  </Block>
                  <Block icon={<Rocket className="w-3.5 h-3.5" />} title="Projects to build">
                    <ul className="text-[13px] text-muted-foreground space-y-0.5 list-disc list-inside marker:text-[var(--neon-purple)]">
                      {r.projects.map((p) => <li key={p}>{p}</li>)}
                    </ul>
                  </Block>
                  <Block icon={<Users className="w-3.5 h-3.5" />} title="Leadership milestone">
                    <p className="text-[13px] text-muted-foreground">{r.leadership}</p>
                  </Block>
                </div>

                {r.certifications.length > 0 && (
                  <div className="mt-4 flex items-center gap-2 flex-wrap text-[11px]">
                    <Award className="w-3.5 h-3.5 text-[var(--neon-cyan)]" />
                    <span className="text-muted-foreground">Helpful certifications:</span>
                    {r.certifications.map((c) => (
                      <span key={c} className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10">{c}</span>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* HOW TO ACHIEVE — 90-day plan */}
      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.3em] text-[var(--neon-cyan)] flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5" /> How to achieve it
            </p>
            <h3 className="text-2xl font-semibold mt-1">Your next 90 days</h3>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-3">
          {plan.ninetyDay.map((m, i) => (
            <motion.div
              key={m.month}
              initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.08 }}
              className="glass rounded-2xl p-5 hover:border-[var(--neon-cyan)]/40 transition"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase tracking-widest text-[var(--neon-cyan)]">{m.month}</span>
                <span className="w-7 h-7 rounded-full bg-gradient-to-br from-[var(--neon-cyan)]/20 to-[var(--neon-purple)]/20 border border-[var(--neon-cyan)]/30 flex items-center justify-center text-xs font-bold">
                  {i + 1}
                </span>
              </div>
              <h4 className="font-semibold mt-2">{m.focus}</h4>
              <ul className="mt-3 space-y-2 text-[13px] text-muted-foreground">
                {m.actions.map((a) => (
                  <li key={a} className="flex gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[var(--neon-cyan)] mt-0.5 shrink-0" />
                    <span>{a}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 1-year + 3-year */}
      <section className="grid md:grid-cols-2 gap-4">
        <HorizonCard
          icon={<Compass className="w-4 h-4 text-[var(--neon-cyan)]" />}
          tag="1-year growth plan"
          target={plan.oneYear.target}
          focus={plan.oneYear.focus}
          comp={plan.oneYear.compensation}
          milestones={plan.oneYear.milestones}
          accent="var(--neon-cyan)"
        />
        <HorizonCard
          icon={<Rocket className="w-4 h-4 text-[var(--neon-purple)]" />}
          tag="3-year long-term path"
          target={plan.threeYear.target}
          focus={plan.threeYear.focus}
          comp={plan.threeYear.compensation}
          milestones={plan.threeYear.milestones}
          horizon={plan.threeYear.horizon}
          accent="var(--neon-purple)"
        />
      </section>

      {/* Alternative roadmap */}
      {data.altRoadmap?.length > 0 && (
        <section className="glass rounded-2xl p-6">
          <div className="flex items-baseline justify-between flex-wrap gap-2 mb-4">
            <div>
              <h3 className="font-semibold text-lg">Alternative route</h3>
              <p className="text-xs text-muted-foreground">A second growth path that leverages adjacent strengths in your profile.</p>
            </div>
            <span className="text-xs px-2 py-1 rounded-full bg-[var(--neon-purple)]/20 text-[var(--neon-purple)]">Optional path</span>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {data.altRoadmap.map((r, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                className="glass rounded-xl p-4 hover:border-[var(--neon-purple)]/40 transition"
              >
                <div className="text-[10px] uppercase tracking-wider text-[var(--neon-purple)]">{r.label}</div>
                <div className="font-semibold mt-1 text-sm">{r.stage}</div>
                <div className="text-xs text-muted-foreground mt-1">{r.skill}</div>
                <div className="text-[var(--neon-cyan)] text-sm font-semibold mt-2">${r.salaryK}k+</div>
              </motion.div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function Block({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-widest text-muted-foreground flex items-center gap-1.5 mb-2">
        {icon} {title}
      </p>
      {children}
    </div>
  );
}

function HorizonCard({
  icon, tag, target, focus, comp, milestones, horizon, accent,
}: {
  icon: React.ReactNode; tag: string; target: string; focus: string; comp: string;
  milestones: string[]; horizon?: string; accent: string;
}) {
  return (
    <div className="glass rounded-2xl p-6 border-l-4" style={{ borderColor: accent }}>
      <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground flex items-center gap-2">
        {icon} {tag}
      </p>
      <h4 className="text-xl font-semibold mt-2">{target}</h4>
      <p className="text-[13px] text-muted-foreground italic mt-1">{focus}</p>
      {horizon && <p className="text-[11px] text-muted-foreground mt-1">Long-horizon target: <span className="text-foreground">{horizon}</span></p>}
      <div className="mt-3 inline-block text-xs px-2 py-1 rounded-full" style={{ background: `color-mix(in oklab, ${accent} 18%, transparent)`, color: accent }}>
        Comp target {comp}
      </div>
      <ul className="mt-4 space-y-2 text-[13px] text-muted-foreground">
        {milestones.map((m) => (
          <li key={m} className="flex gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: accent }} />
            <span>{m}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
