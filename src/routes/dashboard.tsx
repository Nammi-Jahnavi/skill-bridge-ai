// Dashboard layout — wraps all /dashboard/* child routes.
import { createFileRoute, Outlet, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { currentUser, isOnboarded } from "@/lib/user-store";
import type { UserProfile } from "@/lib/ml-engine";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — SkillBridge AI" }] }),
  component: DashboardLayout,
});

function DashboardLayout() {
  const navigate = useNavigate();
  const [user, setUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    const u = currentUser();
    if (!u) { navigate({ to: "/login" }); return; }
    if (!isOnboarded(u)) { navigate({ to: "/onboarding" }); return; }
    setUser(u);
  }, [navigate]);

  if (!user) return null;
  return (
    <div className="min-h-screen">
      <Sidebar />
      <main className="md:ml-64 p-6 md:p-10">
        <Outlet />
      </main>
    </div>
  );
}
