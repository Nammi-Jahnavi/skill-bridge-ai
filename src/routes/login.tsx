import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { login, isOnboarded } from "@/lib/user-store";
import { motion } from "framer-motion";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Login — SkillBridge AI" }] }),
  component: Login,
});

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const user = login(email.trim(), password);
      navigate({ to: isOnboarded(user) ? "/dashboard" : "/onboarding" });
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
          <h1 className="text-2xl font-bold mb-2">Welcome back</h1>
          <p className="text-sm text-muted-foreground mb-6">Continue your growth journey.</p>
          <div className="space-y-4">
            <label className="block">
              <span className="text-xs uppercase tracking-wider text-muted-foreground">Email</span>
              <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" className="mt-1 w-full px-4 py-3 rounded-xl bg-[var(--color-input)] border border-border focus:border-[var(--neon-cyan)] outline-none" />
            </label>
            <label className="block">
              <span className="text-xs uppercase tracking-wider text-muted-foreground">Password</span>
              <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" className="mt-1 w-full px-4 py-3 rounded-xl bg-[var(--color-input)] border border-border focus:border-[var(--neon-cyan)] outline-none" />
            </label>
            {error && <p className="text-xs text-destructive">{error}</p>}
            <button type="submit" className="w-full py-3 rounded-xl bg-gradient-to-r from-[var(--neon-cyan)] to-[var(--neon-purple)] text-background font-semibold shadow-[var(--shadow-glow)]">
              Log in
            </button>
            <p className="text-xs text-center text-muted-foreground">
              No account? <Link to="/signup" className="text-[var(--neon-cyan)]">Sign up</Link>
            </p>
          </div>
        </motion.form>
      </div>
    </div>
  );
}
