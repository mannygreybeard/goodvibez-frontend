export interface Organization {
  id: string;
  slug: string;
  name: string;
  domain?: string;
  created_at: string;
  user_count: number;
  project_count: number;
}

export type ThemePreference = "system" | "light" | "dark";

export interface User {
  id: string;
  email: string;
  name: string;
  avatar_url?: string;
  role: "member" | "admin" | "super_admin" | "approver" | "viewer";
  theme_preference?: ThemePreference;
}

export interface AppProject {
  id: string;
  name: string;
  description: string;
  slug: string;
  owner: string;
  owner_avatar?: string;
  created_by?: string;
  stars: number;
  composite_score: number;
  security_score?: number;
  pipeline_score?: number;
  community_score?: number;
  pipeline_status: "success" | "running" | "failed" | "pending";
  org_approved?: boolean;
  can_delete?: boolean;
  status?: string;
  can_request_promotion?: boolean;
  can_resolve_denial?: boolean;
  promotion_eligibility?: {
    eligible: boolean;
    failures: Array<{ field: string; required: number; actual: number | null }>;
  };
  pending_denial_notes?: string | null;
  denial_resolved_at?: string | null;
  github_repo?: string;
  tags: string[];
  readme?: string | null;
  updated_at: string;
  created_at: string;
}

export interface ScoreBadge {
  type: "security" | "pipeline" | "community" | "composite";
  label: string;
  value: number;
  max: number;
  color: "rose" | "green" | "blue" | "amber";
}

export interface ActivityItem {
  id: string;
  type: "deploy" | "submit" | "vote" | "promote";
  message: string;
  project_name?: string;
  user_name: string;
  timestamp: string;
}

export interface Contributor {
  id: string;
  name: string;
  avatar_url?: string;
  score: number;
  projects: number;
  rank: number;
}

export interface ApiKey {
  id: string;
  name: string;
  prefix: string;
  created_at: string;
  last_used_at?: string;
  raw_key?: string;
}

export interface Deployment {
  id: string;
  name: string;
  status: "healthy" | "degraded" | "progressing" | "failed";
  version: string;
  deployed_at: string;
  argocd_url?: string;
}

export interface FileNode {
  name: string;
  path: string;
  type: "file" | "directory";
  children?: FileNode[];
}

export const MOCK_ORGS: Organization[] = [
  {
    id: "org-1",
    slug: "acme",
    name: "Acme Corp",
    domain: "acme.goodvibez.app",
    created_at: "2025-11-01T00:00:00Z",
    user_count: 142,
    project_count: 38,
  },
  {
    id: "org-2",
    slug: "globex",
    name: "Globex Industries",
    domain: "globex.goodvibez.app",
    created_at: "2025-12-15T00:00:00Z",
    user_count: 89,
    project_count: 21,
  },
  {
    id: "org-3",
    slug: "initech",
    name: "Initech",
    domain: "initech.goodvibez.app",
    created_at: "2026-01-20T00:00:00Z",
    user_count: 56,
    project_count: 14,
  },
];

export const MOCK_USER: User = {
  id: "user-1",
  email: "alex@acme.com",
  name: "Alex Chen",
  avatar_url: "https://avatars.githubusercontent.com/u/1?v=4",
  role: "admin",
  theme_preference: "system",
};

export const MOCK_PROJECTS: AppProject[] = [
  {
    id: "proj-1",
    name: "Invoice Automator",
    description: "AI-powered invoice processing with OCR and approval workflows",
    slug: "invoice-automator",
    owner: "Alex Chen",
    owner_avatar: "https://avatars.githubusercontent.com/u/1?v=4",
    stars: 47,
    composite_score: 92,
    pipeline_status: "success",
    org_approved: true,
    github_repo: "acme-corp/invoice-automator",
    tags: ["python", "fastapi", "ai"],
    updated_at: "2026-06-14T10:30:00Z",
    created_at: "2026-03-01T00:00:00Z",
  },
  {
    id: "proj-2",
    name: "Team Dashboard",
    description: "Real-time team metrics and sprint tracking dashboard",
    slug: "team-dashboard",
    owner: "Jordan Lee",
    owner_avatar: "https://avatars.githubusercontent.com/u/2?v=4",
    stars: 31,
    composite_score: 85,
    pipeline_status: "success",
    tags: ["react", "nextjs", "charts"],
    updated_at: "2026-06-13T15:00:00Z",
    created_at: "2026-04-10T00:00:00Z",
  },
  {
    id: "proj-3",
    name: "Data Pipeline",
    description: "ETL pipeline for customer analytics with dbt transforms",
    slug: "data-pipeline",
    owner: "Sam Rivera",
    owner_avatar: "https://avatars.githubusercontent.com/u/3?v=4",
    stars: 22,
    composite_score: 78,
    pipeline_status: "running",
    tags: ["python", "dbt", "snowflake"],
    updated_at: "2026-06-14T08:00:00Z",
    created_at: "2026-05-01T00:00:00Z",
  },
  {
    id: "proj-4",
    name: "HR Onboarding Bot",
    description: "Slack bot for new hire onboarding and document collection",
    slug: "hr-onboarding-bot",
    owner: "Taylor Kim",
    owner_avatar: "https://avatars.githubusercontent.com/u/4?v=4",
    stars: 18,
    composite_score: 71,
    pipeline_status: "success",
    org_approved: true,
    tags: ["node", "slack", "ai"],
    updated_at: "2026-06-12T12:00:00Z",
    created_at: "2026-05-15T00:00:00Z",
  },
  {
    id: "proj-5",
    name: "API Gateway",
    description: "Internal API gateway with rate limiting and auth proxy",
    slug: "api-gateway",
    owner: "Morgan Patel",
    owner_avatar: "https://avatars.githubusercontent.com/u/5?v=4",
    stars: 15,
    composite_score: 88,
    pipeline_status: "failed",
    tags: ["go", "kubernetes", "gateway"],
    updated_at: "2026-06-11T09:00:00Z",
    created_at: "2026-02-20T00:00:00Z",
  },
  {
    id: "proj-6",
    name: "Compliance Checker",
    description: "Automated SOC2 and GDPR compliance scanning tool",
    slug: "compliance-checker",
    owner: "Alex Chen",
    owner_avatar: "https://avatars.githubusercontent.com/u/1?v=4",
    stars: 29,
    composite_score: 94,
    pipeline_status: "success",
    org_approved: true,
    tags: ["python", "security", "compliance"],
    updated_at: "2026-06-14T14:00:00Z",
    created_at: "2026-01-10T00:00:00Z",
  },
];

export const MOCK_ACTIVITY: ActivityItem[] = [
  {
    id: "act-1",
    type: "deploy",
    message: "Deployed v2.1.0 to production",
    project_name: "Invoice Automator",
    user_name: "Alex Chen",
    timestamp: "2026-06-14T10:30:00Z",
  },
  {
    id: "act-2",
    type: "submit",
    message: "Submitted new code via MCP agent",
    project_name: "Data Pipeline",
    user_name: "Sam Rivera",
    timestamp: "2026-06-14T08:00:00Z",
  },
  {
    id: "act-3",
    type: "vote",
    message: "Upvoted project",
    project_name: "Compliance Checker",
    user_name: "Jordan Lee",
    timestamp: "2026-06-13T18:00:00Z",
  },
  {
    id: "act-4",
    type: "promote",
    message: "Promoted to Org Tools catalog",
    project_name: "HR Onboarding Bot",
    user_name: "Taylor Kim",
    timestamp: "2026-06-12T12:00:00Z",
  },
];

export const MOCK_CONTRIBUTORS: Contributor[] = [
  { id: "c-1", name: "Alex Chen", avatar_url: "https://avatars.githubusercontent.com/u/1?v=4", score: 1240, projects: 8, rank: 1 },
  { id: "c-2", name: "Jordan Lee", avatar_url: "https://avatars.githubusercontent.com/u/2?v=4", score: 980, projects: 6, rank: 2 },
  { id: "c-3", name: "Sam Rivera", avatar_url: "https://avatars.githubusercontent.com/u/3?v=4", score: 870, projects: 5, rank: 3 },
  { id: "c-4", name: "Taylor Kim", avatar_url: "https://avatars.githubusercontent.com/u/4?v=4", score: 720, projects: 4, rank: 4 },
  { id: "c-5", name: "Morgan Patel", avatar_url: "https://avatars.githubusercontent.com/u/5?v=4", score: 650, projects: 3, rank: 5 },
];

export const MOCK_API_KEYS: ApiKey[] = [
  {
    id: "key-1",
    name: "Cursor Agent",
    prefix: "gv_live_a1b2",
    created_at: "2026-05-01T00:00:00Z",
    last_used_at: "2026-06-14T10:00:00Z",
  },
  {
    id: "key-2",
    name: "CI Pipeline",
    prefix: "gv_live_c3d4",
    created_at: "2026-04-15T00:00:00Z",
    last_used_at: "2026-06-13T08:00:00Z",
  },
];

export const MOCK_DEPLOYMENTS: Deployment[] = [
  {
    id: "dep-1",
    name: "invoice-automator",
    status: "healthy",
    version: "v2.1.0",
    deployed_at: "2026-06-14T10:30:00Z",
    argocd_url: "https://argocd.acme.internal/applications/invoice-automator",
  },
];

export const MOCK_FILE_TREE: FileNode[] = [
  {
    name: "src",
    path: "src",
    type: "directory",
    children: [
      { name: "main.py", path: "src/main.py", type: "file" },
      { name: "api", path: "src/api", type: "directory", children: [
        { name: "routes.py", path: "src/api/routes.py", type: "file" },
        { name: "models.py", path: "src/api/models.py", type: "file" },
      ]},
    ],
  },
  { name: "Dockerfile", path: "Dockerfile", type: "file" },
  { name: "requirements.txt", path: "requirements.txt", type: "file" },
  { name: ".github", path: ".github", type: "directory", children: [
    { name: "workflows", path: ".github/workflows", type: "directory", children: [
      { name: "ci.yml", path: ".github/workflows/ci.yml", type: "file" },
      { name: "deploy.yml", path: ".github/workflows/deploy.yml", type: "file" },
    ]},
  ]},
];

export const MOCK_FILE_CONTENTS: Record<string, string> = {
  "src/main.py": 'from fastapi import FastAPI\n\napp = FastAPI()\n\n@app.get("/health")\ndef health():\n    return {"status": "ok"}\n',
  "src/api/routes.py": "from fastapi import APIRouter\n\nrouter = APIRouter()\n",
  "src/api/models.py": "from pydantic import BaseModel\n\nclass Item(BaseModel):\n    name: str\n",
  Dockerfile: "FROM python:3.12-slim\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install -r requirements.txt\nCOPY . .\nCMD [\"uvicorn\", \"src.main:app\", \"--host\", \"0.0.0.0\"]\n",
  "requirements.txt": "fastapi\nuvicorn[standard]\n",
  ".github/workflows/ci.yml": "name: CI\non: [push]\njobs:\n  build:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n",
  ".github/workflows/deploy.yml": "name: Deploy\non:\n  workflow_dispatch:\njobs:\n  deploy:\n    runs-on: ubuntu-latest\n",
};

export const MOCK_RULES_YAML = `# GoodVibez Organization Rules
version: "1.0"

stack:
  allowed_languages:
    - python
    - typescript
    - go
  required_files:
    - Dockerfile
    - README.md

security:
  require_sast: true
  max_critical_vulns: 0
  secrets_scan: true

deployment:
  require_approval: true
  resources:
    max_cpu: "2"
    max_memory: "4Gi"
    max_replicas: 5
  environments:
    - staging
    - production
`;

export function getProjectScores(project: AppProject): ScoreBadge[] {
  const pipeline =
    project.pipeline_score ??
    (project.pipeline_status === "success" ? 95 : project.pipeline_status === "running" ? 60 : 40);
  const community = project.community_score ?? Math.min(100, project.stars * 2);
  const security = project.security_score ?? 0;
  const composite = project.composite_score ?? 0;

  return [
    { type: "security", label: "Security", value: security, max: 100, color: "rose" },
    { type: "pipeline", label: "Pipeline", value: pipeline, max: 100, color: "green" },
    { type: "community", label: "Community", value: community, max: 100, color: "blue" },
    { type: "composite", label: "Composite", value: composite, max: 100, color: "amber" },
  ];
}
