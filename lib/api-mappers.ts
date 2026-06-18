import type { ApiKey, AppProject, Organization, User } from "./mock-data";

interface BackendUserMe {
  id: string;
  email: string;
  name: string;
  role: string;
  theme_preference?: User["theme_preference"];
}

interface BackendProjectSummary {
  id: string;
  name: string;
  slug: string;
  status: string;
  github_repo: string | null;
}

interface BackendProjectDetail extends BackendProjectSummary {
  description: string | null;
  github_default_branch: string;
  created_by?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  latest_composite_score: number | null;
  can_delete?: boolean;
  tags?: string[];
  readme?: string | null;
}

interface BackendOrg {
  id: string;
  name: string;
  slug: string;
  schema_name: string;
  is_active: boolean;
}

interface BackendApiKey {
  id: string;
  name: string;
  key_prefix: string;
  raw_key?: string | null;
  created_at?: string | null;
  last_used_at?: string | null;
}

export function mapUser(user: BackendUserMe): User {
  const role =
    user.role === "regular_user"
      ? "member"
      : user.role === "platform_super_admin"
        ? "super_admin"
        : (user.role as User["role"]);

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role,
    theme_preference: user.theme_preference ?? "system",
  };
}

export function mapProject(
  project: BackendProjectSummary | BackendProjectDetail,
  extras?: Partial<AppProject>,
): AppProject {
  const detail = project as BackendProjectDetail;
  const score = detail.latest_composite_score ?? 0;
  const pipelineStatus =
    project.status === "active"
      ? "success"
      : project.status === "failed"
        ? "failed"
        : project.status === "processing"
          ? "running"
          : "pending";

  return {
    id: project.id,
    name: project.name,
    slug: project.slug,
    description: detail.description ?? "",
    owner: extras?.owner ?? "",
    created_by: detail.created_by ?? extras?.created_by,
    stars: extras?.stars ?? 0,
    composite_score: score,
    pipeline_status: pipelineStatus,
    org_approved: extras?.org_approved ?? false,
    can_delete: detail.can_delete ?? extras?.can_delete ?? false,
    github_repo: project.github_repo ?? extras?.github_repo,
    tags: detail.tags ?? extras?.tags ?? [],
    readme: detail.readme ?? extras?.readme ?? null,
    updated_at: detail.updated_at ?? extras?.updated_at ?? new Date().toISOString(),
    created_at: detail.created_at ?? extras?.created_at ?? new Date().toISOString(),
  };
}

export function mapOrganization(org: BackendOrg): Organization {
  return {
    id: org.id,
    slug: org.slug,
    name: org.name,
    created_at: new Date().toISOString(),
    user_count: 0,
    project_count: 0,
  };
}

export function mapApiKey(key: BackendApiKey): ApiKey {
  return {
    id: key.id,
    name: key.name,
    prefix: key.key_prefix,
    created_at: key.created_at ?? new Date().toISOString(),
    last_used_at: key.last_used_at ?? undefined,
    raw_key: key.raw_key ?? undefined,
  };
}

export function rulesetsToYaml(rulesets: Array<{ name: string; version: string; rules: unknown }>): string {
  if (rulesets.length === 0) {
    return "# No rulesets configured yet\n";
  }
  const active = rulesets[0];
  return [
    `# ${active.name} v${active.version}`,
    JSON.stringify(active.rules, null, 2),
  ].join("\n");
}
