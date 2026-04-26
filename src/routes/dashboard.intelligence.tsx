import { createFileRoute } from "@tanstack/react-router";
import { Brain, Sparkles, Eye, Target } from "lucide-react";
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Legend, ResponsiveContainer } from "recharts";
import { useDashboardData } from "@/lib/use-dashboard";
import { ScoreRing } from "@/components/ScoreRing";

export const Route = createFileRoute("/dashboard/intelligence")({
  head: () => ({ meta: [{ title: "Skill Intelligence — SkillBridge AI" }] }),
  component: IntelligencePage,
});

function IntelligencePage() {
  const ctx = useDashboardData();
  if (!ctx) return null;
  const { data } = ctx;
  const i = data.intelligence;

  return (
    <div className="space-y-8 max-w-6xl">
      <header className="space-y-2">
        <p className="text-xs uppercase tracking-widest text-[var(--neon-cyan)] flex items-center gap-2"><Brain className="w-4 h-4" /> Skill Intelligence</p>
        <h1 className="text-4xl font-bold">Your <span className="text-gradient">skill graph</span>, decoded</h1>
        <p className="text-muted-foreground max-w-2xl">Strongest signals, hidden strengths, confidence calibration, and rare valuable combinations.</p>
      </header>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="glass-glow rounded-2xl p-6">
          <h3 className="font-semibold mb-3">Level vs confidence radar</h3>
          {i.radar.length > 2 ? (
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart data={i.radar}>
                <PolarGrid stroke="var(--color-border)" />
                <PolarAngleAxis dataKey="skill" stroke="var(--color-muted-foreground)" fontSize={11} />
                <PolarRadiusAxis stroke="var(--color-muted-foreground)" fontSize={10} />
                <Radar name="Level" dataKey="level" stroke="oklch(0.78 0.18 220)" fill="oklch(0.78 0.18 220)" fillOpacity={0.3} />
                <Radar name="Confidence" dataKey="confidence" stroke="oklch(0.65 0.25 300)" fill="oklch(0.65 0.25 300)" fillOpacity={0.2} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </RadarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-muted-foreground italic py-12 text-center">Add 3+ skills to unlock the radar visualization.</p>
          )}
        </div>

        <div className="glass rounded-2xl p-6 flex flex-col gap-4">
          <h3 className="font-semibold">Adaptability signals</h3>
          <div className="grid grid-cols-2 gap-4">
            <ScoreRing value={i.adaptability} label="Adaptability" color="oklch(0.78 0.18 220)" size={120} />
            <ScoreRing value={i.learningVelocity} label="Learning velocity" color="oklch(0.65 0.25 300)" size={120} />
          </div>
          <p className="text-xs text-muted-foreground">Adaptability rises with breadth + rare combos. Learning velocity tracks confidence across skills.</p>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <Card title="Strongest skills" items={i.strongest.map(s => `${s.name} (L${s.level}/C${s.confidence})`)} accent="cyan" />
        <Card title="Skills to invest in" items={i.weakest.map(s => `${s.name} (L${s.level}/C${s.confidence})`)} accent="purple" />
        <Card title="Confidence mismatch" items={i.mismatch.length ? i.mismatch.map(s => `${s.name} (L${s.level} vs C${s.confidence})`) : ["You rate yourself accurately ✓"]} accent="pink" />
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="glass-glow rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-3"><Sparkles className="w-4 h-4 text-[var(--neon-cyan)]" /> <h4 className="font-semibold">Rare valuable combinations</h4></div>
          {i.rareCombos.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {i.rareCombos.map((c) => (
                <span key={c} className="px-3 py-1.5 rounded-xl text-sm bg-gradient-to-r from-[var(--neon-cyan)]/20 to-[var(--neon-purple)]/20 border border-[var(--neon-cyan)]/40">{c}</span>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground italic">No rare combinations yet — try pairing product + engineering, or design + code.</p>
          )}
        </div>
        <div className="glass rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-3"><Eye className="w-4 h-4 text-[var(--neon-purple)]" /> <h4 className="font-semibold">Hidden strengths</h4></div>
          {i.hidden.length > 0 ? (
            <ul className="text-sm space-y-1">
              {i.hidden.map((h) => (
                <li key={h.name} className="text-muted-foreground">· You're better at <span className="text-foreground font-medium">{h.name}</span> than your confidence suggests.</li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground italic">No hidden strengths detected — keep tracking confidence honestly.</p>
          )}
        </div>
      </div>

      {i.nextBest && (
        <div className="glass-glow rounded-2xl p-5 border border-[var(--neon-cyan)]/30">
          <div className="flex items-center gap-2 mb-2 text-[var(--neon-cyan)] text-xs uppercase tracking-wider"><Target className="w-4 h-4" /> Best next skill to learn</div>
          <div className="flex items-baseline justify-between flex-wrap gap-2">
            <h4 className="text-2xl font-bold capitalize">{i.nextBest.skill}</h4>
            <span className="text-xs px-2 py-1 rounded-full bg-[var(--neon-purple)]/20 text-[var(--neon-purple)]">{i.nextBest.effort}</span>
          </div>
          <p className="text-sm text-muted-foreground mt-1">Adding this unlocks: <span className="text-foreground">{i.nextBest.unlocks.join(", ")}</span></p>
          <div className="mt-3 h-2 rounded-full bg-muted overflow-hidden">
            <div className="h-full bg-gradient-to-r from-[var(--neon-cyan)] to-[var(--neon-purple)]" style={{ width: `${i.nextBest.impact}%` }} />
          </div>
        </div>
      )}
    </div>
  );
}

function Card({ title, items, accent }: { title: string; items: string[]; accent: "cyan" | "purple" | "pink" }) {
  const color = accent === "cyan" ? "var(--neon-cyan)" : accent === "purple" ? "var(--neon-purple)" : "var(--neon-pink)";
  return (
    <div className="glass rounded-2xl p-5">
      <h4 className="font-semibold mb-3" style={{ color }}>{title}</h4>
      <ul className="space-y-1.5 text-sm">
        {items.map((it) => <li key={it} className="text-muted-foreground">· {it}</li>)}
      </ul>
    </div>
  );
}
