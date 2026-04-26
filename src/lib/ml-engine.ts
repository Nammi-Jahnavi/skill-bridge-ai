// SkillBridge AI — Intelligence engine
// Pure TypeScript heuristic + scoring engine. Runs identically on server and client.
// Replaces a Flask/sklearn backend with deterministic, explainable formulas tied to user signals.

export type Skill = { name: string; level: number; confidence: number };

export type WorkStyle = "Remote" | "Hybrid" | "Onsite" | "Async";
export type UserGoal =
  | "Higher salary"
  | "Leadership"
  | "Build a startup"
  | "Specialize deeply"
  | "Job stability"
  | "Creative freedom"
  | "Global opportunities";

export type UserProfile = {
  id: string;
  name: string;
  email: string;
  userType: "Student" | "Employee" | "Freelancer";
  role: string;
  industry: string;
  skills: Skill[];
  interests: string[];
  workStyle: WorkStyle;
  goals: UserGoal[];
  createdAt: number;
};

export type Tier = "low" | "intermediate" | "advanced";

export type Opportunity = {
  title: string;
  sector: string;
  match: number;
  demand: number;
  readiness: number;
  growth: number;
  adaptability: number;
  risk: number;
  why: string;
  reusable: string[];
  missing: string[];
  quickWins: string[];
  requiredSkills: string[];
  unlockMonths: number;
  difficulty: "Easy" | "Medium" | "Hard";
  salaryMinK: number;
  salaryMaxK: number;
  reasons: { transferable: string; demand: string; path: string };
  domainBoost: number;
};

const OPPORTUNITY_DB: Array<{
  title: string;
  sector: string;
  required: string[];
  related: string[];
  demand: number;
  growth: number;
  risk: number;
  difficulty: "Easy" | "Medium" | "Hard";
  salaryMinK: number;
  salaryMaxK: number;
}> = [
  { title: "Product Engineer", sector: "SaaS", required: ["react", "typescript", "product"], related: ["javascript", "ui design", "css", "api"], demand: 92, growth: 88, risk: 16, difficulty: "Medium", salaryMinK: 90, salaryMaxK: 180 },
  { title: "AI Workflow Builder", sector: "AI & Automation", required: ["python", "llm", "automation"], related: ["javascript", "api", "prompt", "n8n"], demand: 96, growth: 95, risk: 10, difficulty: "Medium", salaryMinK: 110, salaryMaxK: 220 },
  { title: "Growth Analyst", sector: "Data Analytics", required: ["sql", "analytics", "excel"], related: ["data", "statistics", "marketing"], demand: 85, growth: 80, risk: 24, difficulty: "Easy", salaryMinK: 70, salaryMaxK: 140 },
  { title: "Cloud Solutions Specialist", sector: "Cloud", required: ["aws", "docker", "linux"], related: ["devops", "kubernetes", "networking"], demand: 90, growth: 86, risk: 18, difficulty: "Hard", salaryMinK: 100, salaryMaxK: 200 },
  { title: "Cybersecurity Strategist", sector: "Cybersecurity", required: ["security", "networking", "linux"], related: ["python", "cloud", "scripting"], demand: 94, growth: 91, risk: 8, difficulty: "Hard", salaryMinK: 110, salaryMaxK: 210 },
  { title: "Data Product Analyst", sector: "Data Analytics", required: ["sql", "python", "analytics"], related: ["dashboards", "spark", "tableau"], demand: 89, growth: 84, risk: 20, difficulty: "Medium", salaryMinK: 95, salaryMaxK: 180 },
  { title: "Frontend Engineer", sector: "SaaS", required: ["react", "css", "javascript"], related: ["typescript", "ui design", "html"], demand: 80, growth: 70, risk: 30, difficulty: "Easy", salaryMinK: 80, salaryMaxK: 150 },
  { title: "FinTech Product Manager", sector: "FinTech", required: ["product", "finance", "analytics"], related: ["sql", "communication", "strategy"], demand: 82, growth: 78, risk: 18, difficulty: "Hard", salaryMinK: 120, salaryMaxK: 240 },
  { title: "HealthTech UX Designer", sector: "HealthTech", required: ["ui design", "research", "figma"], related: ["empathy", "prototyping", "accessibility"], demand: 76, growth: 74, risk: 26, difficulty: "Medium", salaryMinK: 80, salaryMaxK: 160 },
  { title: "SaaS Operator", sector: "SaaS", required: ["product", "operations", "analytics"], related: ["sql", "communication", "automation"], demand: 78, growth: 82, risk: 18, difficulty: "Medium", salaryMinK: 90, salaryMaxK: 170 },
  { title: "Customer Success Lead", sector: "SaaS", required: ["communication", "product", "empathy"], related: ["analytics", "sales", "leadership"], demand: 75, growth: 72, risk: 22, difficulty: "Easy", salaryMinK: 70, salaryMaxK: 140 },
  { title: "Automation Builder", sector: "AI & Automation", required: ["javascript", "api", "automation"], related: ["python", "n8n", "zapier"], demand: 88, growth: 90, risk: 12, difficulty: "Medium", salaryMinK: 85, salaryMaxK: 170 },
  { title: "Business Analyst", sector: "FinTech", required: ["excel", "analytics", "communication"], related: ["sql", "powerpoint", "strategy"], demand: 78, growth: 68, risk: 32, difficulty: "Easy", salaryMinK: 65, salaryMaxK: 130 },
  { title: "Founder Track / Indie Operator", sector: "SaaS", required: ["product", "engineering", "sales"], related: ["leadership", "strategy", "marketing", "design"], demand: 65, growth: 95, risk: 10, difficulty: "Hard", salaryMinK: 0, salaryMaxK: 500 },
];

const norm = (s: string) => s.toLowerCase().trim();

// ---------------------- TIER (inferred, never asked) ----------------------
export function profileStrength(p: UserProfile): number {
  const skills = Array.isArray(p?.skills) ? p.skills : [];
  const goals = Array.isArray(p?.goals) ? p.goals : [];
  if (!skills.length) return 12;
  const avgLevel = skills.reduce((a, s) => a + (s.level ?? 0), 0) / skills.length;
  const avgConf = skills.reduce((a, s) => a + (s.confidence ?? 0), 0) / skills.length;
  const breadth = Math.min(skills.length / 8, 1);
  const depth = skills.filter((s) => (s.level ?? 0) >= 7).length;
  const goalsBonus = Math.min(goals.length * 2, 6);
  return Math.round(Math.min(100, avgLevel * 4.5 + avgConf * 3 + breadth * 14 + depth * 3 + goalsBonus));
}

export function profileTier(p: UserProfile): Tier {
  const s = profileStrength(p);
  if (s < 42) return "low";
  if (s < 72) return "intermediate";
  return "advanced";
}

// ---------------------- SIMILARITY / OPPORTUNITY ----------------------
function similarity(userSkills: Skill[], required: string[], related: string[]): number {
  const skillMap = new Map(userSkills.map((s) => [norm(s.name), s]));
  let score = 0;
  const max = required.length * 14 + related.length * 6;
  for (const r of required) {
    const m = skillMap.get(norm(r));
    if (m) {
      score += (m.level / 10) * 14 * (0.55 + (m.confidence / 10) * 0.45);
    } else {
      for (const [k, v] of skillMap) {
        if (k.includes(norm(r)) || norm(r).includes(k)) {
          score += (v.level / 10) * 7;
          break;
        }
      }
    }
  }
  for (const r of related) {
    const m = skillMap.get(norm(r));
    if (m) score += (m.level / 10) * 6;
  }
  return Math.min(100, Math.round((score / Math.max(max, 1)) * 100));
}

function reusableStrengths(userSkills: Skill[], required: string[], related: string[]): string[] {
  const want = new Set([...required, ...related].map(norm));
  return userSkills
    .filter((s) => want.has(norm(s.name)) || [...want].some((w) => w.includes(norm(s.name)) || norm(s.name).includes(w)))
    .sort((a, b) => b.level + b.confidence - (a.level + a.confidence))
    .slice(0, 4)
    .map((s) => s.name);
}

// Sector affinity from industry + interests (real profile→domain mapping)
const SECTOR_KEYWORDS: Record<string, string[]> = {
  "AI & Automation": ["ai", "ml", "automation", "llm", "agent", "data science", "research"],
  "SaaS": ["saas", "product", "software", "startup", "b2b", "platform"],
  "Data Analytics": ["data", "analytics", "bi", "insights", "research", "statistics"],
  "Cloud": ["cloud", "devops", "infrastructure", "aws", "platform"],
  "Cybersecurity": ["security", "cyber", "infosec", "privacy", "compliance"],
  "FinTech": ["finance", "fintech", "banking", "trading", "payments", "crypto"],
  "HealthTech": ["health", "medical", "biotech", "wellness", "clinical"],
  "Creator Economy": ["creator", "content", "media", "design", "writing", "video"],
};

function sectorAffinity(p: UserProfile, sector: string): number {
  const kws = SECTOR_KEYWORDS[sector] ?? [];
  const hay = [p.industry, ...(p.interests ?? []), p.role].filter(Boolean).map(norm).join(" ");
  let hits = 0;
  for (const k of kws) if (hay.includes(k)) hits++;
  return Math.min(25, hits * 9); // 0..25 boost
}

function goalAlignment(p: UserProfile, opp: { salaryMaxK: number; growth: number; risk: number; title: string }): number {
  const goals = new Set((p.goals ?? []).map(String));
  let b = 0;
  if (goals.has("Higher salary") && opp.salaryMaxK >= 170) b += 6;
  if (goals.has("Job stability") && opp.risk <= 20) b += 6;
  if (goals.has("Leadership") && /lead|strategist|manager|head|director/i.test(opp.title)) b += 6;
  if (goals.has("Build a startup") && /founder|operator|builder/i.test(opp.title)) b += 8;
  if (goals.has("Specialize deeply") && opp.growth >= 85) b += 4;
  return b;
}

export function recommendOpportunities(p: UserProfile, top = 5): Opportunity[] {
  const strength = profileStrength(p);
  const tier = profileTier(p);
  const ranked: Opportunity[] = OPPORTUNITY_DB.map((opp) => {
    const baseMatch = similarity(p.skills, opp.required, opp.related);
    const domainBoost = sectorAffinity(p, opp.sector);
    const match = Math.min(100, Math.round(baseMatch * 0.78 + domainBoost));
    const readiness = Math.round(match * 0.7 + strength * 0.3);
    const adaptability = Math.min(100, Math.max(40, Math.round(70 + p.skills.length * 2 - opp.risk / 2)));
    const have = new Set(p.skills.map((s) => norm(s.name)));
    const missing = opp.required.filter((r) => ![...have].some((h) => h.includes(norm(r)) || norm(r).includes(h)));
    const quickWins = missing.slice(0, 2).map((m) => `Ship 1 small project using ${m}`);
    const reusable = reusableStrengths(p.skills, opp.required, opp.related);
    const unlockMonths = Math.max(1, Math.round(missing.length * 2 + (100 - readiness) / 14));
    const why =
      reusable.length > 0
        ? `Builds on your ${reusable.slice(0, 2).join(" + ")}${missing.length ? `; add ${missing.slice(0, 2).join(", ")}` : ""}`
        : `Aligned with growth signals in ${opp.sector}`;

    const transferable = reusable.length
      ? `Your ${reusable.slice(0, 3).join(", ")} translate directly into ${opp.title.toLowerCase()} workflows.`
      : `Adjacent skills from your profile give you a non-zero head start in ${opp.sector}.`;
    const demandReason =
      opp.demand >= 90
        ? `Hiring is accelerating — ${opp.sector} sits in the top decile of demand right now.`
        : opp.demand >= 80
          ? `Steady, well-funded demand across ${opp.sector} with healthy hiring volume.`
          : `Niche but resilient — ${opp.sector} rewards specialists over generalists.`;
    const pathReason =
      missing.length === 0
        ? `You already cover the required skill set — start applying or building in public.`
        : missing.length <= 2
          ? `Closest unlock: add ${missing.join(" + ")} via 1–2 focused projects (~${unlockMonths} months).`
          : `Stage it: pick up ${missing.slice(0, 2).join(" & ")} first, then layer ${missing.slice(2).join(", ")}.`;

    return {
      title: opp.title,
      sector: opp.sector,
      match,
      demand: opp.demand,
      readiness,
      growth: opp.growth,
      adaptability,
      risk: opp.risk,
      why,
      reusable,
      missing,
      quickWins,
      requiredSkills: opp.required,
      unlockMonths,
      difficulty: opp.difficulty,
      salaryMinK: opp.salaryMinK,
      salaryMaxK: opp.salaryMaxK,
      reasons: { transferable, demand: demandReason, path: pathReason },
      domainBoost,
    };
  });

  // Tier-aware ranking + goal alignment + domain affinity baked in.
  const weight = (o: Opportunity) => {
    const goal = goalAlignment(p, o);
    if (tier === "low") return o.match * 0.5 + o.readiness * 0.3 + (o.difficulty === "Easy" ? 20 : 0) + goal;
    if (tier === "advanced") return o.match * 0.4 + o.growth * 0.4 + (/founder|strategist|director|head/i.test(o.title) ? 12 : 0) + goal;
    return o.match * 0.5 + o.growth * 0.3 + o.readiness * 0.1 + goal;
  };
  return ranked.sort((a, b) => weight(b) - weight(a)).slice(0, top);
}

// ---------------------- SKILL GAP ----------------------
export function skillGap(p: UserProfile) {
  const top = recommendOpportunities(p, 4);
  const have = new Set(p.skills.map((s) => norm(s.name)));
  const missing = new Map<string, { count: number; opps: string[]; difficulty: number }>();
  for (const o of top) {
    for (const r of o.requiredSkills) {
      if (![...have].some((h) => h.includes(norm(r)) || norm(r).includes(h))) {
        const cur = missing.get(r) ?? { count: 0, opps: [], difficulty: 0 };
        cur.count++;
        cur.opps.push(o.title);
        cur.difficulty += o.difficulty === "Easy" ? 1 : o.difficulty === "Medium" ? 2 : 3;
        missing.set(r, cur);
      }
    }
  }
  return Array.from(missing.entries())
    .map(([skill, v]) => ({
      skill,
      impact: Math.min(100, v.count * 28),
      unlocks: v.opps,
      effort: v.difficulty <= 2 ? "Quick win" : v.difficulty <= 4 ? "Moderate" : "Deep work",
    }))
    .sort((a, b) => b.impact - a.impact);
}

// ---------------------- AUTOMATION RISK ----------------------
export function automationRisk(p: UserProfile) {
  const roleRisk: Record<string, number> = {
    "data entry": 90, accountant: 70, "frontend developer": 32, designer: 28,
    "product manager": 16, engineer: 22, analyst: 38, marketer: 42, founder: 6,
    "customer support": 65, writer: 52, "ui designer": 26, "data analyst": 38,
    teacher: 28, consultant: 24, "software engineer": 22,
  };
  const baseRisk = roleRisk[norm(p.role)] ?? 38;
  const aiLiteracy = p.skills.find((s) => /ai|llm|prompt|automation|python/i.test(s.name));
  const shield = p.skills.reduce((a, s) => a + s.level, 0) / Math.max(p.skills.length, 1);
  const aiBonus = aiLiteracy ? 8 : 0;
  const adjusted = Math.max(4, Math.round(baseRisk - shield * 1.4 - aiBonus));
  return {
    role: p.role,
    riskScore: adjusted,
    replaceable: ["Repetitive reporting", "Manual data formatting", "Templated communication", "Routine QA checks"],
    safe: ["Strategic decisions", "Stakeholder trust", "Creative direction", "Cross-functional negotiation"],
    reducingSkills: ["AI fluency", "Systems thinking", "Storytelling", "Cross-functional leadership"],
    saferRoles: recommendOpportunities(p, 3).filter((o) => o.risk < adjusted).slice(0, 3).map((o) => o.title),
    trend: Array.from({ length: 6 }).map((_, i) => ({
      year: 2024 + i,
      risk: Math.max(4, Math.min(95, adjusted + i * 2 - 3)),
    })),
  };
}

// ---------------------- MARKET TRENDS ----------------------
export function marketTrends() {
  return [
    { sector: "AI & Automation", demand: 96, growth: 42, hiring: 88, salaryMomentum: 34, stability: 78 },
    { sector: "Cybersecurity", demand: 92, growth: 28, hiring: 82, salaryMomentum: 22, stability: 90 },
    { sector: "Cloud", demand: 88, growth: 22, hiring: 78, salaryMomentum: 18, stability: 86 },
    { sector: "FinTech", demand: 80, growth: 18, hiring: 70, salaryMomentum: 16, stability: 74 },
    { sector: "HealthTech", demand: 78, growth: 24, hiring: 68, salaryMomentum: 14, stability: 80 },
    { sector: "Data Analytics", demand: 86, growth: 20, hiring: 76, salaryMomentum: 18, stability: 82 },
    { sector: "SaaS", demand: 82, growth: 16, hiring: 72, salaryMomentum: 14, stability: 76 },
    { sector: "Creator Economy", demand: 70, growth: 30, hiring: 58, salaryMomentum: 20, stability: 58 },
  ];
}

// 24-month demand timeline per sector (deterministic synthesised curves)
export function trendTimeline() {
  const sectors = marketTrends();
  const months = Array.from({ length: 24 }, (_, i) => i);
  return months.map((m) => {
    const row: Record<string, number | string> = { month: m, label: `M${m + 1}` };
    for (const s of sectors) {
      // logistic-ish growth tied to growth%; small phase per sector for variety
      const phase = (s.sector.charCodeAt(0) % 7) / 10;
      const t = m / 23;
      const lift = s.growth * (0.4 + 0.6 / (1 + Math.exp(-6 * (t - 0.45 + phase * 0.05))));
      row[s.sector] = Math.round(s.demand - s.growth * 0.4 + lift);
    }
    return row;
  });
}

// Sparkline (12 points) of momentum for a sector
export function sectorSparkline(sector: string): number[] {
  const s = marketTrends().find((x) => x.sector === sector);
  if (!s) return [];
  const seed = s.sector.length;
  return Array.from({ length: 12 }, (_, i) => {
    const wobble = Math.sin((i + seed) * 0.9) * 4;
    return Math.round(s.demand - 8 + (i / 11) * (s.growth * 0.3) + wobble);
  });
}

// Heatmap matrix: sectors × dimensions
export function trendHeatmap() {
  const dims = ["Demand", "Hiring", "Salary", "Stability", "Growth"] as const;
  return {
    dims: [...dims],
    rows: marketTrends().map((s) => ({
      sector: s.sector,
      values: [s.demand, s.hiring, 60 + s.salaryMomentum, s.stability, 50 + s.growth],
    })),
  };
}

// ---------------------- ROADMAP (domain-aware) ----------------------
export type RoadmapStage = {
  stage: string;
  label: string;
  salaryK: number;
  skill: string;
  index: number;
  achieve: string;
  projects: string[];
  certifications: string[];
  leadership: string;
  readinessGap: number;
  skills: string[];
};

type Ladder = {
  match: RegExp;
  stages: Array<Omit<RoadmapStage, "index" | "readinessGap">>;
};

const LADDERS: Ladder[] = [
  {
    match: /full[- ]?stack|software|engineer|developer|programmer|backend|frontend/i,
    stages: [
      { stage: "Full Stack Developer", label: "Today · 0–2 yrs", salaryK: 70, skill: "Shipping features end-to-end", skills: ["React", "Node.js", "SQL", "Git"], achieve: "Own a feature from spec to deploy", projects: ["A real SaaS side project", "Open-source PRs"], certifications: ["AWS Cloud Practitioner"], leadership: "Mentor 1 junior peer" },
      { stage: "Senior Full Stack Developer", label: "2–4 yrs", salaryK: 130, skill: "System design + code quality", skills: ["System Design", "Testing", "Cloud", "TypeScript"], achieve: "Lead a complex module across 2+ services", projects: ["Design doc for a multi-service feature", "Performance refactor"], certifications: ["AWS Solutions Architect Associate"], leadership: "Run code reviews + onboarding" },
      { stage: "Staff Engineer / Architect", label: "4–7 yrs", salaryK: 200, skill: "Cross-team architecture", skills: ["Distributed Systems", "Scalability", "Observability", "Security"], achieve: "Define architecture for a product line", projects: ["RFC for platform initiative", "Migration playbook"], certifications: ["AWS Solutions Architect Pro"], leadership: "Influence without authority across 3+ teams" },
      { stage: "Engineering Manager / Director", label: "7–10 yrs", salaryK: 280, skill: "People + delivery + strategy", skills: ["Hiring", "Roadmapping", "Stakeholder Management", "Coaching"], achieve: "Grow a team of 8–15 with clear OKRs", projects: ["Org-wide hiring plan", "Quarterly strategy doc"], certifications: ["ICF coaching basics (optional)"], leadership: "Own headcount, performance, vision" },
      { stage: "CTO / Founder", label: "10+ yrs", salaryK: 400, skill: "Company-level technology bets", skills: ["Vision", "Capital allocation", "Org Design", "Storytelling"], achieve: "Set technology strategy for an entire company", projects: ["Tech vision deck", "Founding team build"], certifications: [], leadership: "Board / investor communication" },
    ],
  },
  {
    match: /design|ux|ui|product designer/i,
    stages: [
      { stage: "UI/UX Designer", label: "Today · 0–2 yrs", salaryK: 55, skill: "Visual + interaction craft", skills: ["Figma", "Design Systems", "Prototyping"], achieve: "Ship 3 polished end-to-end flows", projects: ["Portfolio case studies", "Component library"], certifications: ["Google UX Certificate"], leadership: "Pair with PMs and engineers" },
      { stage: "Senior Product Designer", label: "2–4 yrs", salaryK: 110, skill: "Strategy + research", skills: ["User Research", "Information Architecture", "Accessibility"], achieve: "Own discovery → ship for a key surface", projects: ["Research repo", "Accessibility audit"], certifications: ["NN/g UX Certification"], leadership: "Mentor junior designers" },
      { stage: "Design Lead", label: "4–7 yrs", salaryK: 170, skill: "Multi-product vision", skills: ["Design Strategy", "Workshops", "Design Ops"], achieve: "Lead design across 2+ product areas", projects: ["Design system v2", "Cross-team rituals"], certifications: [], leadership: "Coach a team of 4–8 designers" },
      { stage: "Head of Design", label: "7–10 yrs", salaryK: 240, skill: "Org strategy + hiring", skills: ["Hiring", "Brand", "Operating Model"], achieve: "Build the design org from scratch or 2x it", projects: ["Design org charter", "Hiring rubric"], certifications: [], leadership: "Set vision, hire leads, partner with C-suite" },
      { stage: "CPO / Founder", label: "10+ yrs", salaryK: 350, skill: "Product company strategy", skills: ["Product Vision", "GTM", "Fundraising"], achieve: "Own product across the full company", projects: ["Product strategy", "Founding deck"], certifications: [], leadership: "Board, investors, exec team" },
    ],
  },
  {
    match: /finance|accountant|analyst|investment|banking/i,
    stages: [
      { stage: "Finance Analyst", label: "Today · 0–2 yrs", salaryK: 60, skill: "Modeling + reporting", skills: ["Excel", "SQL", "Financial Modeling"], achieve: "Own a recurring forecast pack", projects: ["3-statement model", "Variance analysis"], certifications: ["CFA Level 1"], leadership: "Partner with one business unit" },
      { stage: "Senior Analyst", label: "2–4 yrs", salaryK: 110, skill: "Driver-based modeling + insight", skills: ["FP&A", "Scenario Modeling", "BI Tools"], achieve: "Lead the budget cycle for a unit", projects: ["Driver-based model", "Investor update pack"], certifications: ["CFA Level 2"], leadership: "Coach junior analysts" },
      { stage: "Strategy / Finance Lead", label: "4–7 yrs", salaryK: 170, skill: "Strategic finance", skills: ["Strategy", "M&A basics", "Capital Allocation"], achieve: "Lead strategic projects across functions", projects: ["Pricing strategy", "M&A diligence"], certifications: ["CFA Charter"], leadership: "Manage 3–6 analysts" },
      { stage: "Finance Manager / VP Finance", label: "7–10 yrs", salaryK: 240, skill: "Org-level finance ops", skills: ["Treasury", "Controls", "Investor Relations"], achieve: "Own finance for a business line", projects: ["Annual operating plan", "Board pack"], certifications: [], leadership: "Hire and lead the finance org" },
      { stage: "CFO / Founder", label: "10+ yrs", salaryK: 350, skill: "Capital + company strategy", skills: ["Fundraising", "Capital Markets", "Vision"], achieve: "Own capital strategy for the company", projects: ["Fundraise", "IPO readiness"], certifications: [], leadership: "Board + investor leadership" },
    ],
  },
  {
    match: /market|growth|brand|content|seo/i,
    stages: [
      { stage: "Marketing Executive", label: "Today · 0–2 yrs", salaryK: 50, skill: "Channel execution", skills: ["Content", "SEO basics", "Analytics"], achieve: "Own a single channel end-to-end", projects: ["Content calendar", "Landing page tests"], certifications: ["Google Analytics", "HubSpot Inbound"], leadership: "Coordinate with design + sales" },
      { stage: "Growth Specialist", label: "2–4 yrs", salaryK: 95, skill: "Experimentation + funnel", skills: ["A/B Testing", "SQL", "Lifecycle"], achieve: "Run a quarterly experimentation roadmap", projects: ["Funnel teardown", "Lifecycle program"], certifications: ["Reforge Growth Series"], leadership: "Mentor 1–2 ICs" },
      { stage: "Growth Manager", label: "4–7 yrs", salaryK: 150, skill: "Multi-channel strategy", skills: ["Attribution", "Paid + Organic", "PLG"], achieve: "Own pipeline / activation for a segment", projects: ["GTM playbook", "PLG motion"], certifications: [], leadership: "Lead a pod of 3–5 marketers" },
      { stage: "Head of Growth", label: "7–10 yrs", salaryK: 220, skill: "Org-level growth strategy", skills: ["Forecasting", "Budget Ownership", "Hiring"], achieve: "Own the full growth org and number", projects: ["Annual GTM plan", "Pricing/packaging"], certifications: [], leadership: "Hire + manage growth leadership" },
      { stage: "CMO / Founder", label: "10+ yrs", salaryK: 320, skill: "Company narrative + GTM", skills: ["Brand", "PR", "GTM Vision"], achieve: "Own brand + GTM across the company", projects: ["Category creation", "Founding GTM"], certifications: [], leadership: "Exec team + board" },
    ],
  },
  {
    match: /data|ml|ai|scientist|analytics/i,
    stages: [
      { stage: "Data Analyst", label: "Today · 0–2 yrs", salaryK: 70, skill: "Querying + dashboards", skills: ["SQL", "Python", "BI"], achieve: "Own dashboards for one team", projects: ["KPI dashboard", "Cohort analysis"], certifications: ["Google Data Analytics"], leadership: "Partner with one PM" },
      { stage: "Senior Data Scientist", label: "2–4 yrs", salaryK: 140, skill: "Modeling + experimentation", skills: ["Statistics", "ML", "Experimentation"], achieve: "Ship a production model + readouts", projects: ["Recommender or forecast model", "Causal study"], certifications: ["AWS ML Specialty"], leadership: "Mentor analysts" },
      { stage: "Staff / ML Lead", label: "4–7 yrs", salaryK: 210, skill: "ML systems + strategy", skills: ["MLOps", "Architecture", "Research"], achieve: "Own ML platform / a critical model line", projects: ["MLOps pipeline", "Model evaluation framework"], certifications: [], leadership: "Influence across product + eng" },
      { stage: "Director of Data / AI", label: "7–10 yrs", salaryK: 290, skill: "Org-wide data strategy", skills: ["Governance", "Hiring", "Strategy"], achieve: "Own the data + ML org", projects: ["Data strategy", "Governance program"], certifications: [], leadership: "Hire and lead leaders" },
      { stage: "Chief AI Officer / Founder", label: "10+ yrs", salaryK: 420, skill: "AI bets at company level", skills: ["AI Strategy", "Capital", "Vision"], achieve: "Set AI direction for the company", projects: ["AI roadmap", "Founding team"], certifications: [], leadership: "Board + investors" },
    ],
  },
];

const FALLBACK_LADDER: Ladder["stages"] = [
  { stage: "Practitioner", label: "Today · 0–2 yrs", salaryK: 50, skill: "Core craft", skills: ["Fundamentals"], achieve: "Ship 3 portfolio-worthy outcomes", projects: ["Portfolio piece", "Open contribution"], certifications: [], leadership: "Reliable IC" },
  { stage: "Senior Practitioner", label: "2–4 yrs", salaryK: 95, skill: "Depth + ownership", skills: ["Specialization"], achieve: "Own a workstream end-to-end", projects: ["Cross-functional initiative"], certifications: [], leadership: "Mentor juniors" },
  { stage: "Lead", label: "4–7 yrs", salaryK: 150, skill: "Strategy + leverage", skills: ["Leadership", "Strategy"], achieve: "Lead a team or major initiative", projects: ["Org-wide playbook"], certifications: [], leadership: "Manage a small team" },
  { stage: "Head of Function", label: "7–10 yrs", salaryK: 220, skill: "Org-level ownership", skills: ["Hiring", "Operating model"], achieve: "Own the function for the company", projects: ["Operating plan"], certifications: [], leadership: "Hire and lead leaders" },
  { stage: "Founder / Executive", label: "10+ yrs", salaryK: 320, skill: "Company-level vision", skills: ["Vision", "Capital"], achieve: "Build or run a company", projects: ["Founding work"], certifications: [], leadership: "Exec / board" },
];

function pickLadder(p: UserProfile): Ladder["stages"] {
  const role = (p.role || "").toLowerCase();
  const industry = (p.industry || "").toLowerCase();
  const interests = (p.interests || []).join(" ").toLowerCase();
  const hay = `${role} ${industry} ${interests}`;
  for (const l of LADDERS) if (l.match.test(hay)) return l.stages;
  return FALLBACK_LADDER;
}

export function careerRoadmap(p: UserProfile): RoadmapStage[] {
  const stages = pickLadder(p);
  const strength = profileStrength(p);
  return stages.map((s, i) => ({
    ...s,
    index: i,
    // readiness gap shrinks with current strength but grows with stage seniority
    readinessGap: Math.max(0, Math.min(100, Math.round(i * 22 + (100 - strength) * 0.2 - (i === 0 ? 25 : 0)))),
  }));
}

// ---------------------- ACTION PLAN (90-day / 1-year / 3-year) ----------------------
export function actionPlan(p: UserProfile) {
  const gaps = skillGap(p).slice(0, 3);
  const top = recommendOpportunities(p, 1)[0];
  const stages = careerRoadmap(p);
  const next = stages[1];
  const longer = stages[2];
  const horizon = stages[3] ?? stages[stages.length - 1];

  const g0 = gaps[0]?.skill ?? "your strongest current skill";
  const g1 = gaps[1]?.skill ?? "a complementary skill";
  const g2 = gaps[2]?.skill ?? "communication";

  return {
    ninetyDay: [
      { month: "Month 1", focus: `Learn ${g0} fundamentals`, actions: [`Pick 1 course on ${g0}`, `Take notes in public (LinkedIn / blog)`, `Identify 3 projects that would use it`] },
      { month: "Month 2", focus: `Build a project with ${g0}`, actions: [`Ship a small but real project`, `Get feedback from 3 practitioners`, `Start layering ${g1}`] },
      { month: "Month 3", focus: `Position for ${top?.title ?? next?.stage ?? "your next role"}`, actions: [`Update CV + LinkedIn around new wins`, `Apply to / pitch for 5 ${top?.title ?? "target"} opportunities`, `Have 3 conversations with people in the role`] },
    ],
    oneYear: {
      target: next?.stage ?? "Next stage",
      focus: next?.skill ?? "Depth in core craft",
      milestones: [
        `Become fluent in ${g0} and comfortable with ${g1}`,
        `Lead one cross-functional initiative end-to-end`,
        `Build a public artifact (talk, post, or open-source) that proves the level`,
      ],
      compensation: next ? `~$${next.salaryK}k` : "—",
    },
    threeYear: {
      target: longer?.stage ?? "Senior stage",
      focus: longer?.skill ?? "Strategic ownership",
      horizon: horizon?.stage ?? "Long-term peak",
      milestones: [
        `Own a workstream that materially moves a business KPI`,
        `Develop ${g2} as a leadership multiplier`,
        `Build a network of 20+ peers and 3 senior sponsors in the space`,
      ],
      compensation: longer ? `~$${longer.salaryK}k` : "—",
    },
  };
}

// ---------------------- AI INSIGHT (selective) ----------------------
export function aiInsight(p: UserProfile): { headline: string; body: string; relevant: boolean } {
  const role = (p.role || "").toLowerCase();
  const skillsText = (p.skills || []).map((s) => s.name.toLowerCase()).join(" ");
  const hasAI = /ai|llm|prompt|automation|python|ml/.test(skillsText);

  if (/engineer|developer|software|data|ml|ai/.test(role)) {
    return {
      relevant: true,
      headline: hasAI ? "Compound your AI fluency into product leverage" : "AI-assisted coding can boost your output 30–40%",
      body: hasAI
        ? "You already have AI exposure. Pair it with product thinking to move into AI Product Builder roles, where compensation premiums are 20–35% above standard engineering."
        : "Adopt an AI-pair coding workflow (Cursor, Copilot, Claude Code). Engineers who combine this with system design see the fastest promotion velocity right now.",
    };
  }
  if (/finance|analyst|account/.test(role)) {
    return {
      relevant: true,
      headline: "AI forecasting + analytics is the highest-leverage add",
      body: "Finance professionals layering Python + AI forecasting are seeing rising demand for Strategic Finance roles. Start with one automated reporting workflow this quarter.",
    };
  }
  if (/market|growth|content|brand/.test(role)) {
    return {
      relevant: true,
      headline: "AI-assisted content + analytics unlocks growth roles",
      body: "Combining prompting, lifecycle automation, and analytics is the fastest path from execution to Head of Growth tracks. Pick one workflow per month to automate.",
    };
  }
  if (/design|ux|ui/.test(role)) {
    return {
      relevant: true,
      headline: "AI prototyping shortens your design-to-ship loop",
      body: "Designers fluent in AI prototyping (v0, Figma AI, Cursor) are increasingly favored for Product Designer roles at top startups. Optional but high leverage.",
    };
  }
  return {
    relevant: false,
    headline: "AI is optional for your path right now",
    body: "Focus on core skills first. Once your fundamentals are strong, AI tools will give you extra leverage — not before.",
  };
}

// ---------------------- SKILL INTELLIGENCE ----------------------
const RARE_COMBOS: Array<{ pair: [string, string]; label: string; bonus: number }> = [
  { pair: ["product", "engineering"], label: "Product Engineer", bonus: 18 },
  { pair: ["design", "code"], label: "Design Engineer", bonus: 16 },
  { pair: ["ai", "product"], label: "AI Product Builder", bonus: 22 },
  { pair: ["sales", "engineering"], label: "Forward-deployed Engineer", bonus: 20 },
  { pair: ["data", "storytelling"], label: "Data Storyteller", bonus: 14 },
];

export function skillIntelligence(p: UserProfile) {
  const skills = Array.isArray(p?.skills) ? p.skills : [];
  const sorted = [...skills].sort((a, b) => b.level - a.level);
  const skillNames = skills.map((s) => norm(s.name)).join(" ");
  const rare = RARE_COMBOS.filter((c) =>
    c.pair.every((kw) => skillNames.includes(kw)),
  );
  const adaptability = Math.min(100, 50 + skills.length * 4 + rare.length * 6);
  const learningVelocity = Math.min(
    100,
    40 + Math.round(skills.reduce((a, s) => a + s.confidence, 0) / Math.max(skills.length, 1)) * 4,
  );

  // Best next skill = the missing skill that unlocks the most opportunities (from skillGap)
  const gaps = skillGap(p);
  const nextBest = gaps[0]
    ? { skill: gaps[0].skill, impact: gaps[0].impact, unlocks: gaps[0].unlocks, effort: gaps[0].effort }
    : null;

  return {
    radar: skills.slice(0, 6).map((s) => ({
      skill: s.name,
      level: s.level * 10,
      confidence: s.confidence * 10,
    })),
    strongest: sorted.slice(0, 3),
    weakest: sorted.slice(-3).reverse(),
    mismatch: skills.filter((s) => Math.abs(s.level - s.confidence) >= 3),
    rareCombos: rare.map((r) => r.label),
    adaptability,
    learningVelocity,
    hidden: sorted.filter((s) => s.confidence < s.level - 2).slice(0, 3),
    nextBest,
  };
}

// ---------------------- TOP HIRING INDUSTRIES ----------------------
export function topHiringIndustries(p: UserProfile) {
  const opps = recommendOpportunities(p, 8);
  const trends = marketTrends();
  const bySector = new Map<string, { sector: string; score: number; count: number }>();
  for (const o of opps) {
    const t = trends.find((x) => x.sector === o.sector);
    const score = (t?.hiring ?? 70) * 0.4 + (t?.demand ?? 70) * 0.3 + o.match * 0.3;
    const cur = bySector.get(o.sector) ?? { sector: o.sector, score: 0, count: 0 };
    cur.score += score;
    cur.count += 1;
    bySector.set(o.sector, cur);
  }
  return Array.from(bySector.values())
    .map((s) => ({ sector: s.sector, score: Math.round(s.score / s.count) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
}

// ---------------------- ALTERNATIVE ROADMAP ----------------------
export function alternativeRoadmap(p: UserProfile) {
  const tier = profileTier(p);
  const top = recommendOpportunities(p, 3);
  const pivot = top[1]?.title ?? top[0]?.title ?? "Specialist Track";
  const stages =
    tier === "low"
      ? [
          { stage: p.role || "Today", label: "Today", salaryK: 30, skill: "Core fundamentals" },
          { stage: `${pivot} Apprentice`, label: "6–12 months", salaryK: 50, skill: "Niche depth" },
          { stage: `${pivot} Practitioner`, label: "Year 2", salaryK: 80, skill: "Project portfolio" },
          { stage: `Senior ${pivot}`, label: "Year 3–4", salaryK: 120, skill: "Specialist authority" },
          { stage: `${pivot} Consultant`, label: "Year 5", salaryK: 160, skill: "Independent practice" },
        ]
      : tier === "intermediate"
        ? [
            { stage: p.role || "Today", label: "Today", salaryK: 80, skill: "Current depth" },
            { stage: pivot, label: "Year 1", salaryK: 130, skill: "Adjacent expansion" },
            { stage: `Senior ${pivot}`, label: "Year 2", salaryK: 170, skill: "Cross-domain leverage" },
            { stage: `${pivot} Lead`, label: "Year 3–4", salaryK: 220, skill: "Org-wide impact" },
            { stage: "Independent Operator", label: "Year 5", salaryK: 280, skill: "Equity / consulting" },
          ]
        : [
            { stage: p.role || "Today", label: "Today", salaryK: 160, skill: "Premium specialist" },
            { stage: `Head of ${pivot}`, label: "Year 1", salaryK: 240, skill: "Strategic ownership" },
            { stage: "Advisor / Board", label: "Year 2–3", salaryK: 320, skill: "Portfolio leverage" },
            { stage: "Operator-Investor", label: "Year 4", salaryK: 450, skill: "Capital + influence" },
            { stage: "Founder / GP", label: "Year 5+", salaryK: 700, skill: "Category creation" },
          ];
  return stages.map((s, i) => ({ ...s, index: i }));
}

// ---------------------- FULL ANALYSIS ----------------------
export function fullAnalysis(p: UserProfile) {
  return {
    profile: p,
    strength: profileStrength(p),
    tier: profileTier(p),
    opportunities: recommendOpportunities(p, 5),
    skillGap: skillGap(p),
    automation: automationRisk(p),
    trends: marketTrends(),
    roadmap: careerRoadmap(p),
    altRoadmap: alternativeRoadmap(p),
    topIndustries: topHiringIndustries(p),
    intelligence: skillIntelligence(p),
    actionPlan: actionPlan(p),
    ai: aiInsight(p),
  };
}
