// Client-side user store backed by localStorage.
// Mirrors the users.json schema described in the original spec.
import type { UserProfile } from "./ml-engine";

const USERS_KEY = "skillbridge.users";
const SESSION_KEY = "skillbridge.session";

type StoredUser = UserProfile & { password: string };

function isBrowser() {
  return typeof window !== "undefined";
}

function readUsers(): StoredUser[] {
  if (!isBrowser()) return [];
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
  } catch {
    return [];
  }
}

function writeUsers(users: StoredUser[]) {
  if (!isBrowser()) return;
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function signup(email: string, password: string, name: string): UserProfile {
  const users = readUsers();
  if (users.some((u) => u.email === email)) throw new Error("Email already registered");
  const user: StoredUser = {
    id: crypto.randomUUID(),
    name,
    email,
    password,
    userType: "Student",
    role: "",
    industry: "",
    skills: [],
    interests: [],
    workStyle: "Hybrid",
    goals: [],
    createdAt: Date.now(),
  };
  users.push(user);
  writeUsers(users);
  localStorage.setItem(SESSION_KEY, user.id);
  const { password: _p, ...profile } = user;
  return profile;
}

export function login(email: string, password: string): UserProfile {
  const users = readUsers();
  const user = users.find((u) => u.email === email && u.password === password);
  if (!user) throw new Error("Invalid email or password");
  localStorage.setItem(SESSION_KEY, user.id);
  const { password: _p, ...profile } = user;
  return profile;
}

export function logout() {
  if (isBrowser()) localStorage.removeItem(SESSION_KEY);
}

function normalize(profile: UserProfile): UserProfile {
  return {
    ...profile,
    skills: Array.isArray(profile.skills) ? profile.skills.filter((s) => s && typeof s.name === "string").map((s) => ({
      name: s.name,
      level: typeof s.level === "number" ? s.level : 5,
      confidence: typeof s.confidence === "number" ? s.confidence : 5,
    })) : [],
    interests: Array.isArray(profile.interests) ? profile.interests : [],
    goals: Array.isArray(profile.goals) ? profile.goals : [],
    role: profile.role ?? "",
    industry: profile.industry ?? "",
    workStyle: profile.workStyle ?? "Hybrid",
    userType: profile.userType ?? "Student",
    name: profile.name ?? "",
    email: profile.email ?? "",
  };
}

export function currentUser(): UserProfile | null {
  if (!isBrowser()) return null;
  const id = localStorage.getItem(SESSION_KEY);
  if (!id) return null;
  const user = readUsers().find((u) => u.id === id);
  if (!user) return null;
  const { password: _p, ...profile } = user;
  return normalize(profile as UserProfile);
}

export function saveProfile(updates: Partial<UserProfile>): UserProfile {
  const users = readUsers();
  const id = localStorage.getItem(SESSION_KEY);
  const idx = users.findIndex((u) => u.id === id);
  if (idx === -1) throw new Error("Not logged in");
  users[idx] = { ...users[idx], ...updates };
  writeUsers(users);
  const { password: _p, ...profile } = users[idx];
  return profile;
}

export function isOnboarded(p: UserProfile | null): boolean {
  return !!p && Array.isArray(p.skills) && p.skills.length > 0 && typeof p.role === "string" && p.role.trim().length > 0;
}
