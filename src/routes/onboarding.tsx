import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { X, Plus, ChevronRight, ChevronLeft } from "lucide-react";
import { currentUser, saveProfile, isOnboarded } from "@/lib/user-store";
import type { Skill, UserProfile, UserGoal, WorkStyle } from "@/lib/ml-engine";

export const Route = createFileRoute("/onboarding")({
  head: () => ({ meta: [{ title: "Onboarding — SkillBridge AI" }] }),
  component: Onboarding,
});

const INDUSTRIES = ["Tech / SaaS", "FinTech", "HealthTech", "E-commerce", "Education", "Media / Creator", "Consulting", "Other"];
const WORK_STYLES: WorkStyle[] = ["Remote", "Hybrid", "Onsite", "Async"];
const GOAL_OPTIONS: UserGoal[] = ["Higher salary", "Leadership", "Build a startup", "Specialize deeply", "Job stability", "Creative freedom", "Global opportunities"];
const USER_TYPES: UserProfile["userType"][] = ["Student", "Employee", "Freelancer"];

function Onboarding() {
  const navigate = useNavigate();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [step, setStep] = useState(0);

  const [name, setName] = useState("");
  const [userType, setUserType] = useState<UserProfile["userType"]>("Student");
  const [role, setRole] = useState("");
  const [industry, setIndustry] = useState(INDUSTRIES[0]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [skillInput, setSkillInput] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [interestInput, setInterestInput] = useState("");
  const [workStyle, setWorkStyle] = useState<WorkStyle>("Hybrid");
  const [goals, setGoals] = useState<UserGoal[]>([]);

  useEffect(() => {
    const u = currentUser();
    if (!u) { navigate({ to: "/login" }); return; }
    if (isOnboarded(u)) { navigate({ to: "/dashboard" }); return; }
    setUser(u);
    setName(u.name);
  }, [navigate]);

  if (!user) return null;

  const addSkill = () => {
    const n = skillInput.trim();
    if (!n) return;
    setSkills([...skills, { name: n, level: 6, confidence: 6 }]);
    setSkillInput("");
  };
  const updateSkill = (i: number, patch: Partial<Skill>) => setSkills(skills.map((s, idx) => idx === i ? { ...s, ...patch } : s));
  const removeSkill = (i: number) => setSkills(skills.filter((_, idx) => idx !== i));
  const addInterest = () => {
    const n = interestInput.trim();
    if (!n) return;
    setInterests([...interests, n]);
    setInterestInput("");
  };
  const toggleGoal = (g: UserGoal) => setGoals(goals.includes(g) ? goals.filter((x) => x !== g) : [...goals, g]);

  const steps = ["Identity", "Current focus", "Skills", "Interests & goals"];
  const canNext = [
    name.trim().length >= 2,
    role.trim().length > 1,
    skills.length >= 1,
    goals.length >= 1,
  ];

  const submit = () => {
    saveProfile({ name, userType, role: role.trim(), industry, skills, interests, workStyle, goals });
    navigate({ to: "/analysis" });
  };

  return (
    <div className="min-h-screen px-6 py-12">
      <div className="max-w-3xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2">Tell us about <span className="text-gradient">you</span></h1>
          <p className="text-muted-foreground">We use this to map your strengths to future growth opportunities.</p>
        </motion.div>

        {/* Progress */}
        <div className="flex items-center justify-between mb-8 gap-2">
          {steps.map((s, i) => (
            <div key={s} className="flex-1">
              <div className={`h-1.5 rounded-full ${i <= step ? "bg-gradient-to-r from-[var(--neon-cyan)] to-[var(--neon-purple)]" : "bg-muted"}`} />
              <p className={`text-xs mt-2 ${i === step ? "text-[var(--neon-cyan)]" : "text-muted-foreground"}`}>{s}</p>
            </div>
          ))}
        </div>

        <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="glass-glow rounded-2xl p-6 space-y-5">
          {step === 0 && (
            <>
              <Input label="Full name" value={name} onChange={setName} placeholder="Ada Lovelace" />
              <Pills label="I am a" options={USER_TYPES as unknown as string[]} value={userType} onChange={(v) => setUserType(v as UserProfile["userType"])} />
            </>
          )}
          {step === 1 && (
            <>
              <Input label="Current role / title" value={role} onChange={setRole} placeholder="Frontend Developer" />
              <Pills label="Industry" options={INDUSTRIES} value={industry} onChange={setIndustry} />
              <Pills label="Preferred work style" options={WORK_STYLES as unknown as string[]} value={workStyle} onChange={(v) => setWorkStyle(v as WorkStyle)} />
            </>
          )}
          {step === 2 && (
            <>
              <div>
                <span className="text-xs uppercase tracking-wider text-muted-foreground">Add your skills</span>
                <div className="flex gap-2 mt-1">
                  <input
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSkill())}
                    placeholder="React, Python, SQL, Communication…"
                    className="flex-1 px-4 py-3 rounded-xl bg-[var(--color-input)] border border-border focus:border-[var(--neon-cyan)] outline-none"
                  />
                  <button type="button" onClick={addSkill} className="px-4 rounded-xl bg-[var(--neon-cyan)]/20 border border-[var(--neon-cyan)]/40 text-[var(--neon-cyan)] hover:bg-[var(--neon-cyan)]/30">
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="space-y-3">
                {skills.length === 0 && <p className="text-xs text-muted-foreground italic">Add at least 1 skill. Rate level (how good?) and confidence (how sure?).</p>}
                {skills.map((s, i) => (
                  <div key={i} className="glass rounded-xl p-4">
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-medium">{s.name}</span>
                      <button type="button" onClick={() => removeSkill(i)} className="text-muted-foreground hover:text-destructive"><X className="w-4 h-4" /></button>
                    </div>
                    <Slider label={`Level: ${s.level}/10`} value={s.level} onChange={(v) => updateSkill(i, { level: v })} />
                    <Slider label={`Confidence: ${s.confidence}/10`} value={s.confidence} onChange={(v) => updateSkill(i, { confidence: v })} />
                  </div>
                ))}
              </div>
            </>
          )}
          {step === 3 && (
            <>
              <div>
                <span className="text-xs uppercase tracking-wider text-muted-foreground">Interests</span>
                <div className="flex gap-2 mt-1">
                  <input
                    value={interestInput}
                    onChange={(e) => setInterestInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addInterest())}
                    placeholder="AI, Product, FinTech…"
                    className="flex-1 px-4 py-3 rounded-xl bg-[var(--color-input)] border border-border focus:border-[var(--neon-cyan)] outline-none"
                  />
                  <button type="button" onClick={addInterest} className="px-4 rounded-xl bg-[var(--neon-cyan)]/20 border border-[var(--neon-cyan)]/40 text-[var(--neon-cyan)]">
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex flex-wrap gap-2 mt-3">
                  {interests.map((it, i) => (
                    <span key={i} className="px-3 py-1 rounded-full text-xs glass border border-[var(--neon-purple)]/40 text-[var(--neon-purple)]">{it}</span>
                  ))}
                </div>
              </div>
              <div>
                <span className="text-xs uppercase tracking-wider text-muted-foreground">Your growth goals (pick any)</span>
                <div className="flex flex-wrap gap-2 mt-2">
                  {GOAL_OPTIONS.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => toggleGoal(g)}
                      className={`px-3 py-2 rounded-xl text-sm transition border ${goals.includes(g) ? "bg-[var(--neon-cyan)]/20 border-[var(--neon-cyan)]/50 text-[var(--neon-cyan)]" : "glass border-border hover:border-[var(--neon-cyan)]/30"}`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </motion.div>

        <div className="flex justify-between mt-6">
          <button
            type="button"
            onClick={() => setStep(Math.max(0, step - 1))}
            disabled={step === 0}
            className="px-5 py-3 rounded-xl glass text-sm flex items-center gap-2 disabled:opacity-30"
          >
            <ChevronLeft className="w-4 h-4" /> Back
          </button>
          {step < steps.length - 1 ? (
            <button
              type="button"
              onClick={() => canNext[step] && setStep(step + 1)}
              disabled={!canNext[step]}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-[var(--neon-cyan)] to-[var(--neon-purple)] text-background font-semibold shadow-[var(--shadow-glow)] disabled:opacity-40 flex items-center gap-2"
            >
              Continue <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={submit}
              disabled={!canNext.every(Boolean)}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-[var(--neon-cyan)] to-[var(--neon-purple)] text-background font-semibold shadow-[var(--shadow-glow)] disabled:opacity-40"
            >
              Analyze my profile →
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Input({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <label className="block">
      <span className="text-xs uppercase tracking-wider text-muted-foreground">{label}</span>
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="mt-1 w-full px-4 py-3 rounded-xl bg-[var(--color-input)] border border-border focus:border-[var(--neon-cyan)] outline-none" />
    </label>
  );
}
function Pills({ label, options, value, onChange }: { label: string; options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <span className="text-xs uppercase tracking-wider text-muted-foreground">{label}</span>
      <div className="flex flex-wrap gap-2 mt-2">
        {options.map((o) => (
          <button
            key={o}
            type="button"
            onClick={() => onChange(o)}
            className={`px-3 py-2 rounded-xl text-sm transition border ${value === o ? "bg-[var(--neon-cyan)]/20 border-[var(--neon-cyan)]/50 text-[var(--neon-cyan)]" : "glass border-border hover:border-[var(--neon-cyan)]/30"}`}
          >
            {o}
          </button>
        ))}
      </div>
    </div>
  );
}
function Slider({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <label className="block mt-2">
      <span className="text-xs text-muted-foreground">{label}</span>
      <input type="range" min={1} max={10} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full mt-1 accent-[var(--neon-cyan)]" />
    </label>
  );
}
