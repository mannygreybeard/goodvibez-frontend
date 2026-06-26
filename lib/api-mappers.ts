import type { ApiKey, AppProject, Contributor, Organization, User } from "./mock-data";

interface BackendUserMe {
  id: string;
  email: string;
  name: string;
  first_name?: string | null;
  last_name?: string | null;
  role: string;
  theme_preference?: User["theme_preference"];
  avatar_url?: string | null;
  profile_editable?: boolean;
  oauth_provider?: string | null;
}

interface BackendProjectSummary {
  id: string;
  name: string;
  slug: string;
  status: string;
  github_repo: string | null;
  description?: string | null;
  created_by?: string | null;
  owner_name?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  latest_composite_score?: number | null;
  security_score?: number | null;
  pipeline_score?: number | null;
  community_score?: number | null;
  composite_score?: number | null;
  is_owner?: boolean;
  thumbs_up?: number;
  thumbs_down?: number;
  user_vote?: number | null;
  tags?: string[];
}

interface BackendProjectDetail extends BackendProjectSummary {
  github_default_branch: string;
  can_delete?: boolean;
  readme?: string | null;
  can_request_promotion?: boolean;
  can_resolve_denial?: boolean;
  promotion_eligibility?: AppProject["promotion_eligibility"];
  pending_denial_notes?: string | null;
  denial_resolved_at?: string | null;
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

interface BackendContributor {
  id: string;
  name?: string | null;
  display_name?: string | null;
  avatar_url?: string | null;
  score?: number;
  projects?: number;
  rank?: number;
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
    first_name: user.first_name ?? undefined,
    last_name: user.last_name ?? undefined,
    role,
    theme_preference: user.theme_preference ?? "system",
    avatar_url: user.avatar_url ?? undefined,
    profile_editable: user.profile_editable ?? false,
    oauth_provider: user.oauth_provider ?? undefined,
  };
}

/** Map backend project lifecycle status to deployment pipeline badge (not live CI/ArgoCD). */
export function mapPipelineStatus(project: Pick<BackendProjectSummary, "status" | "github_repo">): AppProject["pipeline_status"] {
  if (project.status === "failed") return "failed";
  if (project.status === "processing") return "running";
  if (!project.github_repo || project.status === "draft") return "pending";
  if (
    project.status === "active" ||
    project.status === "promoted" ||
    project.status === "promotion_pending" ||
    project.status === "promotion_denied"
  ) {
    return "success";
  }
  return "pending";
}

export function mapProject(
  project: BackendProjectSummary | BackendProjectDetail,
  extras?: Partial<AppProject>,
): AppProject {
  const detail = project as BackendProjectDetail;
  const composite = detail.composite_score ?? detail.latest_composite_score ?? 0;
  const pipelineStatus = mapPipelineStatus(project);

  const thumbsUp = detail.thumbs_up ?? extras?.thumbs_up ?? 0;
  const thumbsDown = detail.thumbs_down ?? extras?.thumbs_down ?? 0;
  const userVote = detail.user_vote;
  const normalizedVote =
    userVote === 1 || userVote === 5 ? (userVote as 1 | 5) : extras?.user_vote ?? null;

  return {
    id: project.id,
    name: project.name,
    slug: project.slug,
    description: detail.description ?? extras?.description ?? "",
    owner: detail.owner_name ?? extras?.owner ?? "",
    created_by: detail.created_by ?? extras?.created_by,
    is_owner: detail.is_owner ?? extras?.is_owner ?? false,
    stars: extras?.stars ?? thumbsUp,
    thumbs_up: thumbsUp,
    thumbs_down: thumbsDown,
    user_vote: normalizedVote,
    composite_score: composite,
    security_score: detail.security_score ?? undefined,
    pipeline_score: detail.pipeline_score ?? undefined,
    community_score: detail.community_score ?? undefined,
    pipeline_status: pipelineStatus,
    org_approved: extras?.org_approved ?? project.status === "promoted",
    can_delete: detail.can_delete ?? extras?.can_delete ?? false,
    status: project.status,
    can_request_promotion: detail.can_request_promotion ?? extras?.can_request_promotion ?? false,
    can_resolve_denial: detail.can_resolve_denial ?? extras?.can_resolve_denial ?? false,
    promotion_eligibility: detail.promotion_eligibility ?? extras?.promotion_eligibility,
    pending_denial_notes: detail.pending_denial_notes ?? extras?.pending_denial_notes ?? null,
    denial_resolved_at: detail.denial_resolved_at ?? extras?.denial_resolved_at ?? null,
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

export function mapContributor(contributor: BackendContributor): Contributor {
  return {
    id: contributor.id,
    name: contributor.name ?? contributor.display_name ?? "Unknown",
    avatar_url: contributor.avatar_url ?? undefined,
    score: contributor.score ?? 0,
    projects: contributor.projects ?? 0,
    rank: contributor.rank ?? 0,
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

export function rulesToEditorText(rules: unknown): string {
  return `${JSON.stringify(rules, null, 2)}\n`;
}

/** @deprecated Use rulesToEditorText */
export function rulesetsToYaml(rulesets: Array<{ name: string; version: string; rules: unknown }>): string {
  if (rulesets.length === 0) {
    return "{\n  \n}\n";
  }
  const active = rulesets[0];
  return rulesToEditorText(active.rules);
}
