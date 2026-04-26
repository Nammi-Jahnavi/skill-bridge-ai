import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { LayoutDashboard, GitBranch, Bot, TrendingUp, Brain, BarChart3, Route as RouteIcon, User, LogOut, Sparkles } from "lucide-react";
import { logout } from "@/lib/user-store";

const items = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { to: "/dashboard/skill-bridge", label: "Skill Bridge", icon: GitBranch },
  { to: "/dashboard/automation", label: "Automation Risk", icon: Bot },
  { to: "/dashboard/growth", label: "Future Growth", icon: TrendingUp },
  { to: "/dashboard/intelligence", label: "Skill Intelligence", icon: Brain },
  { to: "/dashboard/trends", label: "Market Trends", icon: BarChart3 },
  { to: "/dashboard/roadmap", label: "Career Progression", icon: RouteIcon },
  { to: "/profile", label: "Profile", icon: User },
] as const;

export function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  return (
    <aside className="hidden md:flex w-64 shrink-0 flex-col glass border-r border-border/50 p-4 fixed left-0 top-0 h-screen z-40">
      <Link to="/" className="flex items-center gap-2 font-bold mb-8 px-2">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--neon-cyan)] to-[var(--neon-purple)] flex items-center justify-center shadow-[var(--shadow-glow)]">
          <Sparkles className="w-4 h-4 text-background" />
        </div>
        <span className="text-gradient">SkillBridge</span>
      </Link>
      <nav className="flex-1 space-y-1">
        {items.map((it) => {
          const active = location.pathname === it.to;
          return (
            <Link
              key={it.to}
              to={it.to}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition ${
                active
                  ? "bg-[var(--neon-cyan)]/10 text-[var(--neon-cyan)] border border-[var(--neon-cyan)]/30"
                  : "text-muted-foreground hover:bg-muted/30 hover:text-foreground"
              }`}
            >
              <it.icon className="w-4 h-4" />
              {it.label}
            </Link>
          );
        })}
      </nav>
      <button
        onClick={() => { logout(); navigate({ to: "/" }); }}
        className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition"
      >
        <LogOut className="w-4 h-4" /> Logout
      </button>
    </aside>
  );
}
