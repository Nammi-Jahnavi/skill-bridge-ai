import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { signup } from "@/lib/user-store";
import { motion } from "framer-motion";

export const Route = createFileRoute("/signup")({
  head: () => ({ meta: [{ title: "Sign Up — SkillBridge AI" }] }),
  component: Signup,
});

function Signup() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      if (name.trim().length < 2) throw new Error("Name too short");
      if (!email.includes("@")) throw new Error("Invalid email");
      if (password.length < 6) throw new Error("Password must be 6+ chars");
      signup(email.trim(), password, name.trim());
      navigate({ to: "/onboarding" });
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="pt-32 px-6 flex justify-center">
        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={onSubmit}
          className="glass-glow rounded-3xl p-8 w-full max-w-md"
        >
          <h1 className="text-2xl font-bold mb-2">Create your account</h1>
          <p className="text-sm text-muted-foreground mb-6">Start mapping your future in 30 seconds.</p>
          <div className="space-y-4">
            <Field label="Full name" value={name} onChange={setName} placeholder="Ada Lovelace" />
            <Field label="Email" value={email} onChange={setEmail} type="email" placeholder="you@email.com" />
            <Field label="Password" value={password} onChange={setPassword} type="password" placeholder="••••••" />
            {error && <p className="text-xs text-destructive">{error}</p>}
            <button type="submit" className="w-full py-3 rounded-xl bg-gradient-to-r from-[var(--neon-cyan)] to-[var(--neon-purple)] text-background font-semibold shadow-[var(--shadow-glow)]">
              Create account
            </button>
            <p className="text-xs text-center text-muted-foreground">
              Have an account? <Link to="/login" className="text-[var(--neon-cyan)]">Log in</Link>
            </p>
          </div>
        </motion.form>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, type = "text", placeholder }: { label: string; value: string; onChange: (v: string) => void; type?: string; placeholder?: string }) {
  return (
    <label className="block">
      <span className="text-xs uppercase tracking-wider text-muted-foreground">{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        type={type}
        placeholder={placeholder}
        className="mt-1 w-full px-4 py-3 rounded-xl bg-[var(--color-input)] border border-border focus:border-[var(--neon-cyan)] outline-none transition"
      />
    </label>
  );
}
