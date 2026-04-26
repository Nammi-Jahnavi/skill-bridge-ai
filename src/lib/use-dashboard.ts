// Shared hook so each dashboard child route can read the analyzed user without prop drilling.
import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { currentUser, isOnboarded } from "./user-store";
import { fullAnalysis, type UserProfile } from "./ml-engine";

export function useDashboardData() {
  const navigate = useNavigate();
  const [user, setUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    const u = currentUser();
    if (!u) { navigate({ to: "/login" }); return; }
    if (!isOnboarded(u)) { navigate({ to: "/onboarding" }); return; }
    setUser(u);
  }, [navigate]);

  if (!user) return null;
  return { user, data: fullAnalysis(user) };
}
