import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Mail, Briefcase, Award, Plus, X, Save, Check } from "lucide-react";
import { Sidebar } from "@/components/Sidebar";
import { currentUser, logout, saveProfile } from "@/lib/user-store";
import { profileStrength, profileTier, type Skill, type UserGoal, type UserProfile, type WorkStyle } from "@/lib/ml-engine";

export const Route = createFileRoute("/profile")({
  head: () => ({ meta: [{ title: "Profile — SkillBridge AI" }] }),
  component: Profile,
});

const INDUSTRIES = ["Tech / SaaS", "FinTech", "HealthTech", "E-commerce", "Education", "Media / Creator", "Consulting", "Other"];
const WORK_STYLES: WorkStyle[] = ["Remote", "Hybrid", "Onsite", "Async"];
const GOAL_OPTIONS: UserGoal[] = ["Higher salary", "Leadership", "Build a startup", "Specialize deeply", "Job stability", "Creative freedom", "Global opportunities"];

function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);

  // edit state
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [industry, setIndustry] = useState("");
  const [workStyle, setWorkStyle] = useState<WorkStyle>("Hybrid");
  const [goals, setGoals] = useState<UserGoal[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [skillInput, setSkillInput] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [interestInput, setInterestInput] = useState("");

  useEffect(() => {
    const u = currentUser();
    if (!u) { navigate({ to: "/login" }); return; }
    setUser(u);
    setName(u.name);
    setRole(u.role);
    setIndustry(u.industry || INDUSTRIES[0]);
    setWorkStyle(u.workStyle || "Hybrid");
    setGoals(u.goals || []);
    setSkills(u.skills);
    setInterests(u.interests);
  }, [navigate]);

  if (!user) return null;

  const addSkill = () => { if (skillInput.trim()) { setSkills([...skills, { name: skillInput.trim(), level: 6, confidence: 6 }]); setSkillInput(""); } };
  const removeSkill = (i: number) => setSkills(skills.filter((_, x) => x !== i));
  const updateSkill = (i: number, patch: Partial<Skill>) => setSkills(skills.map((s, x) => x === i ? { ...s, ...patch } : s));
  const addInterest = () => { if (interestInput.trim()) { setInterests([...interests, interestInput.trim()]); setInterestInput(""); } };
  const removeInterest = (i: number) => setInterests(interests.filter((_, x) => x !== i));
  const toggleGoal = (g: UserGoal) => setGoals(goals.includes(g) ? goals.filter((x) => x !== g) : [...goals, g]);

  const onSave = () => {
    const updated = saveProfile({ name, role, industry, workStyle, goals, skills, interests });
    setUser(updated);
    setEditing(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2200);
  };

  return (
    <div className="min-h-screen">
      <Sidebar />
      <main className="md:ml-64 p-6 md:p-10 max-w-4xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-glow rounded-3xl p-8">
          <div className="flex items-center gap-5 mb-6 flex-wrap">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[var(--neon-cyan)] to-[var(--neon-purple)] flex items-center justify-center text-3xl font-bold text-background shadow-[var(--shadow-glow)]">
              {user.name[0]?.toUpperCase()}
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-bold">{user.name}</h1>
              <p className="text-muted-foreground flex items-center gap-2 mt-1"><Mail className="w-4 h-4" /> {user.email}</p>
            </div>
            <div className="flex gap-2">
              {!editing ? (
                <button onClick={() => setEditing(true)} className="px-5 py-2.5 rounded-xl bg-[var(--neon-cyan)]/20 border border-[var(--neon-cyan)]/40 text-[var(--neon-cyan)] text-sm">
                  Edit profile
                </button>
              ) : (
                <button onClick={onSave} className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[var(--neon-cyan)] to-[var(--neon-purple)] text-background text-sm font-semibold flex items-center gap-2">
                  <Save className="w-4 h-4" /> Save
                </button>
              )}
              <button onClick={() => { logout(); navigate({ to: "/" }); }} className="px-5 py-2.5 rounded-xl glass text-sm hover:border-destructive/50">
                Logout
              </button>
            </div>
          </div>

          {saved && (
            <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="mb-4 flex items-center gap-2 text-sm text-[var(--neon-cyan)]">
              <Check className="w-4 h-4" /> Profile saved — dashboard updated.
            </motion.div>
          )}

          <div className="grid md:grid-cols-3 gap-4 mb-6">
            <Stat icon={Briefcase} label="Role" value={user.role || "—"} />
            <Stat icon={Award} label="Stage" value={profileTier(user)} />
            <Stat icon={Award} label="Strength" value={`${profileStrength(user)}/100`} />
          </div>

          {editing ? (
            <div className="space-y-5">
              <Field label="Full name" value={name} onChange={setName} />
              <Field label="Current role" value={role} onChange={setRole} />
              <Pills label="Industry" options={INDUSTRIES} value={industry} onChange={setIndustry} />
              <Pills label="Work style" options={WORK_STYLES as unknown as string[]} value={workStyle} onChange={(v) => setWorkStyle(v as WorkStyle)} />

              <div>
                <span className="text-xs uppercase tracking-wider text-muted-foreground">Growth goals</span>
                <div className="flex flex-wrap gap-2 mt-2">
                  {GOAL_OPTIONS.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => toggleGoal(g)}
                      className={`px-3 py-1.5 rounded-xl text-xs transition border ${goals.includes(g) ? "bg-[var(--neon-cyan)]/20 border-[var(--neon-cyan)]/50 text-[var(--neon-cyan)]" : "glass border-border hover:border-[var(--neon-cyan)]/30"}`}
                    >{g}</button>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-xs uppercase tracking-wider text-muted-foreground">Skills</span>
                <div className="flex gap-2 mt-1">
                  <input value={skillInput} onChange={(e) => setSkillInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSkill())} placeholder="Add a skill" className="flex-1 px-4 py-2.5 rounded-xl bg-[var(--color-input)] border border-border focus:border-[var(--neon-cyan)] outline-none text-sm" />
                  <button type="button" onClick={addSkill} className="px-4 rounded-xl bg-[var(--neon-cyan)]/20 border border-[var(--neon-cyan)]/40 text-[var(--neon-cyan)]"><Plus className="w-4 h-4" /></button>
                </div>
                <div className="space-y-2 mt-3">
                  {skills.map((s, i) => (
                    <div key={i} className="glass rounded-xl p-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">{s.name}</span>
                        <button type="button" onClick={() => removeSkill(i)} className="text-muted-foreground hover:text-destructive"><X className="w-3.5 h-3.5" /></button>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <label className="text-[11px] text-muted-foreground">L: {s.level}<input type="range" min={1} max={10} value={s.level} onChange={(e) => updateSkill(i, { level: Number(e.target.value) })} className="w-full accent-[var(--neon-cyan)]" /></label>
                        <label className="text-[11px] text-muted-foreground">C: {s.confidence}<input type="range" min={1} max={10} value={s.confidence} onChange={(e) => updateSkill(i, { confidence: Number(e.target.value) })} className="w-full accent-[var(--neon-purple)]" /></label>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-xs uppercase tracking-wider text-muted-foreground">Interests</span>
                <div className="flex gap-2 mt-1">
                  <input value={interestInput} onChange={(e) => setInterestInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addInterest())} placeholder="Add an interest" className="flex-1 px-4 py-2.5 rounded-xl bg-[var(--color-input)] border border-border focus:border-[var(--neon-cyan)] outline-none text-sm" />
                  <button type="button" onClick={addInterest} className="px-4 rounded-xl bg-[var(--neon-cyan)]/20 border border-[var(--neon-cyan)]/40 text-[var(--neon-cyan)]"><Plus className="w-4 h-4" /></button>
                </div>
                <div className="flex flex-wrap gap-2 mt-3">
                  {interests.map((it, i) => (
                    <span key={i} className="px-3 py-1 rounded-full text-xs glass border border-[var(--neon-purple)]/40 text-[var(--neon-purple)] flex items-center gap-1">
                      {it}
                      <button type="button" onClick={() => removeInterest(i)}><X className="w-3 h-3" /></button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div>
                <p className="text-xs uppercase tracking-wider text-muted-foreground mb-2">Skills</p>
                <div className="flex flex-wrap gap-2">
                  {user.skills.map((s) => (
                    <span key={s.name} className="px-3 py-1 rounded-full text-sm glass border border-[var(--neon-cyan)]/30">
                      {s.name} <span className="text-xs text-muted-foreground">L{s.level}/C{s.confidence}</span>
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-muted-foreground mb-2">Interests</p>
                <div className="flex flex-wrap gap-2">
                  {user.interests.map((i) => (
                    <span key={i} className="px-3 py-1 rounded-full text-xs glass border border-[var(--neon-purple)]/30 text-[var(--neon-purple)]">{i}</span>
                  ))}
                </div>
              </div>
              {user.goals?.length > 0 && (
                <div>
                  <p className="text-xs uppercase tracking-wider text-muted-foreground mb-2">Growth goals</p>
                  <div className="flex flex-wrap gap-2">
                    {user.goals.map((g) => (
                      <span key={g} className="px-3 py-1 rounded-full text-xs glass border border-[var(--neon-cyan)]/30 text-[var(--neon-cyan)]">{g}</span>
                    ))}
                  </div>
                </div>
              )}
              <p className="text-xs text-muted-foreground">Industry: {user.industry || "—"} · Work style: {user.workStyle}</p>
            </div>
          )}
        </motion.div>
      </main>
    </div>
  );
}

function Stat({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string }) {
  return (
    <div className="glass rounded-xl p-4">
      <div className="flex items-center gap-2 text-xs text-muted-foreground"><Icon className="w-3.5 h-3.5" /> {label}</div>
      <div className="font-semibold mt-1 capitalize">{value}</div>
    </div>
  );
}
function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="block">
      <span className="text-xs uppercase tracking-wider text-muted-foreground">{label}</span>
      <input value={value} onChange={(e) => onChange(e.target.value)} className="mt-1 w-full px-4 py-2.5 rounded-xl bg-[var(--color-input)] border border-border focus:border-[var(--neon-cyan)] outline-none text-sm" />
    </label>
  );
}
function Pills({ label, options, value, onChange }: { label: string; options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <span className="text-xs uppercase tracking-wider text-muted-foreground">{label}</span>
      <div className="flex flex-wrap gap-2 mt-2">
        {options.map((o) => (
          <button key={o} type="button" onClick={() => onChange(o)} className={`px-3 py-1.5 rounded-xl text-xs transition border ${value === o ? "bg-[var(--neon-cyan)]/20 border-[var(--neon-cyan)]/50 text-[var(--neon-cyan)]" : "glass border-border hover:border-[var(--neon-cyan)]/30"}`}>
            {o}
          </button>
        ))}
      </div>
    </div>
  );
}
