import { Link } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";

export function Navbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-border/50">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-bold text-lg">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--neon-cyan)] to-[var(--neon-purple)] flex items-center justify-center shadow-[var(--shadow-glow)]">
            <Sparkles className="w-4 h-4 text-background" />
          </div>
          <span className="text-gradient">SkillBridge AI</span>
        </Link>
        <div className="hidden md:flex items-center gap-8 text-sm text-muted-foreground">
          <Link to="/" className="hover:text-foreground transition">Home</Link>
          <a href="#features" className="hover:text-foreground transition">Features</a>
          <Link to="/login" className="hover:text-foreground transition">Login</Link>
          <Link
            to="/signup"
            className="px-4 py-2 rounded-lg bg-gradient-to-r from-[var(--neon-cyan)] to-[var(--neon-purple)] text-background font-medium hover:shadow-[var(--shadow-glow)] transition"
          >
            Get Started
          </Link>
        </div>
      </div>
    </nav>
  );
}
