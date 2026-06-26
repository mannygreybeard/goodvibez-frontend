import {
  MOCK_ACTIVITY,
  MOCK_API_KEYS,
  MOCK_CONTRIBUTORS,
  MOCK_DEPLOYMENTS,
  MOCK_FILE_TREE,
  MOCK_FILE_CONTENTS,
  MOCK_ORGS,
  MOCK_PROJECTS,
  MOCK_RULES_YAML,
  MOCK_USER,
  type ActivityItem,
  type ApiKey,
  type AppProject,
  type Contributor,
  type Deployment,
  type FileNode,
  type Organization,
  type ThemePreference,
  type User,
} from "./mock-data";
import { USE_MOCK_FALLBACK } from "./app-env";
import type { ApiAuthScope } from "./api-headers.client";
import {
  mapApiKey,
  mapContributor,
  mapOrganization,
  mapProject,
  mapUser,
  rulesToEditorText,
} from "./api-mappers";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
const DEFAULT_TENANT_SLUG = process.env.NEXT_PUBLIC_DEFAULT_TENANT_SLUG ?? "enterprise";

export type GetApiHeadersFn = (
  orgSlug: string,
  scope?: ApiAuthScope,
) => HeadersInit | Promise<HeadersInit>;

class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export interface PromptRecord {
  slug: string;
  title: string;
  description: string;
  category: string;
  featured: boolean;
  mcp_expose: boolean;
  placeholders: string[];
  is_customized: boolean;
  content?: string;
}

export interface WorkflowRun {
  id: number;
  name: string;
  status: string;
  conclusion: string | null;
  event: string;
  branch: string;
  head_sha: string;
  created_at: string;
  updated_at: string;
  html_url: string;
  failed_job: string | null;
  failed_step: string | null;
}

export interface WorkflowRunLogExcerpt {
  run_id: number;
  job_name: string;
  step_name: string;
  lines: string[];
  truncated: boolean;
  html_url: string;
}

export interface PromotionReviewPayload {
  project: {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    github_repo: string | null;
    status: string;
    owner_name: string | null;
    tags: string[];
    thumbs_up: number;
    thumbs_down: number;
    created_at: string | null;
    updated_at: string | null;
  };
  promotion: {
    id: string;
    requested_at: string | null;
    requested_by_name: string | null;
  };
  scores: {
    security_score: number | null;
    pipeline_score: number | null;
    community_score: number | null;
    composite_score: number | null;
  };
  security_summary: {
    score: number | null;
    finding_counts?: Record<string, number>;
    blocked?: boolean;
  };
}

export function createApiClient(getApiHeaders: GetApiHeadersFn) {
  async function fetchApi<T>(
    path: string,
    orgSlug: string,
    options?: RequestInit & { auth?: ApiAuthScope },
  ): Promise<T> {
    const { auth = "org", ...fetchOptions } = {
      ...options,
      auth: options?.auth ?? "org",
    };
    const headers = await getApiHeaders(orgSlug, auth);

    const res = await fetch(`${API_URL}${path}`, {
      ...fetchOptions,
      headers: {
        ...headers,
        ...fetchOptions.headers,
      },
      credentials: "include",
      cache: "no-store",
    });

    if (!res.ok) {
      let message = `API error: ${res.status} ${res.statusText}`;
      try {
        const body = await res.json();
        if (body?.error) message = body.error;
      } catch {
        // ignore
      }
      throw new ApiError(res.status, message);
    }

    if (res.status === 204) {
      return undefined as T;
    }

    return res.json();
  }

  async function fetchWithFallback<T>(
    path: string,
    orgSlug: string,
    fallback: T,
    options?: RequestInit & { auth?: ApiAuthScope },
  ): Promise<T> {
    try {
      return await fetchApi<T>(path, orgSlug, options);
    } catch (err) {
      if (USE_MOCK_FALLBACK) {
        return fallback;
      }
      throw err;
    }
  }

  async function fetchOptional<T>(
    path: string,
    orgSlug: string,
    fallback: T,
    options?: RequestInit,
  ): Promise<T> {
    try {
      return await fetchApi<T>(path, orgSlug, options);
    } catch (err) {
      if (USE_MOCK_FALLBACK) {
        return fallback;
      }
      if (err instanceof ApiError && (err.status === 404 || err.status === 401)) {
        return fallback;
      }
      throw err;
    }
  }

  async function mutateWithMockNoop(operation: () => Promise<void>): Promise<void> {
    try {
      await operation();
    } catch (err) {
      if (!USE_MOCK_FALLBACK) {
        throw err;
      }
    }
  }

  async function getOrganizations(): Promise<Organization[]> {
    const orgs = await fetchWithFallback<Array<Record<string, unknown>>>(
      "/api/platform/organizations",
      "platform",
      MOCK_ORGS as unknown as Array<Record<string, unknown>>,
      { auth: "platform" },
    );
    return orgs.map((org) =>
      mapOrganization(org as unknown as Parameters<typeof mapOrganization>[0]),
    );
  }

  async function getAccessibleOrganizations(orgSlug: string): Promise<Organization[]> {
    const orgs = await fetchWithFallback<Array<Record<string, unknown>>>(
      "/api/organizations",
      orgSlug,
      MOCK_ORGS as unknown as Array<Record<string, unknown>>,
    );
    return orgs.map((org) =>
      mapOrganization(org as unknown as Parameters<typeof mapOrganization>[0]),
    );
  }

  async function createOrganization(data: {
    slug: string;
    name: string;
    tenant_slug?: string;
  }): Promise<Organization> {
    try {
      const org = await fetchApi<Record<string, unknown>>(
        "/api/platform/organizations",
        "platform",
        {
          method: "POST",
          auth: "platform",
          body: JSON.stringify({
            ...data,
            tenant_slug: data.tenant_slug ?? DEFAULT_TENANT_SLUG,
          }),
        },
      );
      return mapOrganization(org as unknown as Parameters<typeof mapOrganization>[0]);
    } catch (err) {
      if (!USE_MOCK_FALLBACK) {
        throw err;
      }
      return {
        id: `org-${Date.now()}`,
        slug: data.slug,
        name: data.name,
        created_at: new Date().toISOString(),
        user_count: 0,
        project_count: 0,
      };
    }
  }

  async function getCurrentUser(orgSlug: string): Promise<User> {
    const user = await fetchWithFallback<Record<string, unknown>>(
      "/api/users/me",
      orgSlug,
      MOCK_USER as unknown as Record<string, unknown>,
    );
    return mapUser(user as unknown as Parameters<typeof mapUser>[0]);
  }

  async function updateProfile(
    orgSlug: string,
    profile: { first_name?: string | null; last_name?: string | null },
  ): Promise<User> {
    try {
      const user = await fetchApi<Record<string, unknown>>(`/api/users/me/profile`, orgSlug, {
        method: "PATCH",
        body: JSON.stringify(profile),
      });
      return mapUser(user as unknown as Parameters<typeof mapUser>[0]);
    } catch (err) {
      if (!USE_MOCK_FALLBACK) {
        throw err;
      }
      const first = profile.first_name?.trim() || "";
      const last = profile.last_name?.trim() || "";
      return {
        ...MOCK_USER,
        first_name: first || undefined,
        last_name: last || undefined,
        name: [first, last].filter(Boolean).join(" ") || MOCK_USER.name,
      };
    }
  }

  async function uploadAvatar(orgSlug: string, file: File): Promise<User> {
    try {
      const headers = await getApiHeaders(orgSlug);
      const formData = new FormData();
      formData.append("file", file);
      const authHeaders = { ...(headers as Record<string, string>) };
      delete authHeaders["Content-Type"];

      const res = await fetch(`${API_URL}/api/users/me/avatar`, {
        method: "PUT",
        headers: authHeaders,
        body: formData,
        credentials: "include",
        cache: "no-store",
      });

      if (!res.ok) {
        let message = `API error: ${res.status} ${res.statusText}`;
        try {
          const body = await res.json();
          if (body?.error) message = body.error;
        } catch {
          // ignore
        }
        throw new ApiError(res.status, message);
      }

      const user = (await res.json()) as Record<string, unknown>;
      return mapUser(user as unknown as Parameters<typeof mapUser>[0]);
    } catch (err) {
      if (!USE_MOCK_FALLBACK) {
        throw err;
      }
      return {
        ...MOCK_USER,
        avatar_url: MOCK_USER.avatar_url,
      };
    }
  }

  async function deleteAvatar(orgSlug: string): Promise<User> {
    try {
      const user = await fetchApi<Record<string, unknown>>(`/api/users/me/avatar`, orgSlug, {
        method: "DELETE",
      });
      return mapUser(user as unknown as Parameters<typeof mapUser>[0]);
    } catch (err) {
      if (!USE_MOCK_FALLBACK) {
        throw err;
      }
      return {
        ...MOCK_USER,
        avatar_url: undefined,
      };
    }
  }

  async function fetchAvatarBlob(orgSlug: string, avatarPath: string): Promise<string | null> {
    if (avatarPath.startsWith("http://") || avatarPath.startsWith("https://")) {
      return avatarPath;
    }
    const headers = await getApiHeaders(orgSlug);
    const authHeaders = { ...(headers as Record<string, string>) };
    delete authHeaders["Content-Type"];

    const res = await fetch(`${API_URL}${avatarPath}`, {
      headers: authHeaders,
      credentials: "include",
      cache: "no-store",
    });
    if (!res.ok) {
      return null;
    }
    const blob = await res.blob();
    return URL.createObjectURL(blob);
  }

  async function fetchProjectList(
    path: string,
    orgSlug: string,
    mockFallback: AppProject[],
  ): Promise<AppProject[]> {
    const projects = await fetchWithFallback<Array<Record<string, unknown>>>(
      path,
      orgSlug,
      mockFallback as unknown as Array<Record<string, unknown>>,
    );
    return projects.map((project) =>
      mapProject(project as unknown as Parameters<typeof mapProject>[0]),
    );
  }

  async function getLibraryProjects(orgSlug: string): Promise<AppProject[]> {
    const mockLibrary = MOCK_PROJECTS.filter((p) => p.github_repo);
    return fetchProjectList("/api/projects/library", orgSlug, mockLibrary);
  }

  async function getMyProjects(orgSlug: string): Promise<AppProject[]> {
    let mockMine = MOCK_PROJECTS;
    if (USE_MOCK_FALLBACK) {
      const user = await getCurrentUser(orgSlug);
      mockMine = MOCK_PROJECTS.filter((p) => p.owner === user.name);
    }
    return fetchProjectList("/api/projects/mine", orgSlug, mockMine);
  }

  async function getProjects(orgSlug: string): Promise<AppProject[]> {
    return getLibraryProjects(orgSlug);
  }

  async function getProject(
    orgSlug: string,
    projectId: string,
  ): Promise<AppProject | null> {
    const fallback = MOCK_PROJECTS.find((p) => p.id === projectId) ?? null;
    try {
      const project = await fetchApi<Record<string, unknown>>(
        `/api/projects/${projectId}`,
        orgSlug,
      );
      return mapProject(project as unknown as Parameters<typeof mapProject>[0], {
        can_delete: (project.can_delete as boolean | undefined) ?? false,
      });
    } catch (err) {
      if (USE_MOCK_FALLBACK) {
        const user = await getCurrentUser(orgSlug).catch(() => null);
        if (fallback && user) {
          return {
            ...fallback,
            is_owner: fallback.owner === user.name,
            can_delete: user.role === "admin" || fallback.owner === user.name,
          };
        }
        return fallback;
      }
      throw err;
    }
  }

  async function getOrgToolsProjects(orgSlug: string): Promise<AppProject[]> {
    return fetchProjectList("/api/projects/org-tools", orgSlug, MOCK_PROJECTS.filter((p) => p.org_approved));
  }

  async function getActivity(orgSlug: string): Promise<ActivityItem[]> {
    return fetchOptional(`/api/activity`, orgSlug, USE_MOCK_FALLBACK ? MOCK_ACTIVITY : []);
  }

  async function getContributors(orgSlug: string): Promise<Contributor[]> {
    const data = await fetchOptional<Array<Record<string, unknown>>>(
      `/api/leaderboard/contributors`,
      orgSlug,
      USE_MOCK_FALLBACK ? (MOCK_CONTRIBUTORS as unknown as Array<Record<string, unknown>>) : [],
    );
    return (data ?? []).map((contributor) =>
      mapContributor(contributor as unknown as Parameters<typeof mapContributor>[0]),
    );
  }

  async function getTopApps(orgSlug: string): Promise<AppProject[]> {
    const mockTop = [...MOCK_PROJECTS]
      .sort((a, b) => b.composite_score - a.composite_score)
      .slice(0, 5);
    return fetchProjectList("/api/projects/top-apps", orgSlug, mockTop);
  }

  async function updateUserPreferences(
    orgSlug: string,
    preferences: { theme_preference: User["theme_preference"] },
  ): Promise<void> {
    if (USE_MOCK_FALLBACK) {
      return;
    }

    try {
      const res = await fetch(`${API_URL}/api/users/me/preferences`, {
        method: "PATCH",
        headers: await getApiHeaders(orgSlug),
        credentials: "include",
        body: JSON.stringify({
          theme_preference: preferences.theme_preference ?? "system",
        }),
      });

      if (!res.ok) {
        console.warn("Failed to save theme preference:", res.status, res.statusText);
      }
    } catch (err) {
      console.warn("Failed to save theme preference:", err);
    }
  }

  async function getUserProjects(orgSlug: string): Promise<AppProject[]> {
    return getMyProjects(orgSlug);
  }

  async function castVote(
    orgSlug: string,
    projectId: string,
    value: 1 | 5,
  ): Promise<void> {
    await mutateWithMockNoop(async () => {
      await fetchApi("/api/votes", orgSlug, {
        method: "POST",
        body: JSON.stringify({ project_id: projectId, value }),
      });
    });
  }

  async function removeVote(orgSlug: string, projectId: string): Promise<void> {
    await mutateWithMockNoop(async () => {
      await fetchApi(`/api/votes/project/${projectId}`, orgSlug, {
        method: "DELETE",
      });
    });
  }

  async function getDeployments(
    orgSlug: string,
    projectId: string,
  ): Promise<Deployment[]> {
    const query = new URLSearchParams({ project_id: projectId });
    return fetchOptional(
      `/api/deployments?${query}`,
      orgSlug,
      USE_MOCK_FALLBACK ? MOCK_DEPLOYMENTS : [],
    );
  }

  async function getFileTree(
    orgSlug: string,
    projectId: string,
  ): Promise<FileNode[]> {
    const query = new URLSearchParams({ project_id: projectId });
    return fetchOptional(
      `/api/files?${query}`,
      orgSlug,
      USE_MOCK_FALLBACK ? MOCK_FILE_TREE : [],
    );
  }

  async function getFileContent(
    orgSlug: string,
    projectId: string,
    path: string,
  ): Promise<string | null> {
    const query = new URLSearchParams({ path });
    const data = await fetchOptional<{ path: string; content: string } | null>(
      `/api/projects/${projectId}/github/files?${query}`,
      orgSlug,
      USE_MOCK_FALLBACK && path in MOCK_FILE_CONTENTS
        ? { path, content: MOCK_FILE_CONTENTS[path] }
        : null,
    );
    return data?.content ?? null;
  }

  async function getWorkflowRuns(orgSlug: string, projectId: string): Promise<WorkflowRun[]> {
    const data = await fetchApi<{ runs: WorkflowRun[] }>(
      `/api/projects/${projectId}/github/workflow-runs?limit=10`,
      orgSlug,
    );
    return data.runs ?? [];
  }

  async function getWorkflowRunLogs(
    orgSlug: string,
    projectId: string,
    runId: number,
  ): Promise<WorkflowRunLogExcerpt> {
    return fetchApi<WorkflowRunLogExcerpt>(
      `/api/projects/${projectId}/github/workflow-runs/${runId}/logs`,
      orgSlug,
    );
  }

  async function getApiKeys(orgSlug: string): Promise<ApiKey[]> {
    const data = await fetchOptional<{ api_keys: Array<Record<string, unknown>> }>(
      "/api/admin/api-keys",
      orgSlug,
      {
        api_keys: USE_MOCK_FALLBACK
          ? (MOCK_API_KEYS as unknown as Array<Record<string, unknown>>)
          : [],
      },
    );
    return (data.api_keys ?? []).map((key) =>
      mapApiKey(key as unknown as Parameters<typeof mapApiKey>[0]),
    );
  }

  async function createApiKey(orgSlug: string, name: string): Promise<ApiKey> {
    try {
      const key = await fetchApi<Record<string, unknown>>(`/api/admin/api-keys`, orgSlug, {
        method: "POST",
        body: JSON.stringify({ name }),
      });
      return mapApiKey(key as unknown as Parameters<typeof mapApiKey>[0]);
    } catch (err) {
      if (!USE_MOCK_FALLBACK) {
        throw err;
      }
      return {
        id: `key-${Date.now()}`,
        name,
        prefix: `gv_live_${Math.random().toString(36).slice(2, 8)}`,
        created_at: new Date().toISOString(),
      };
    }
  }

  async function revokeApiKey(orgSlug: string, keyId: string): Promise<void> {
    await mutateWithMockNoop(() =>
      fetchApi(`/api/admin/api-keys/${keyId}`, orgSlug, {
        method: "DELETE",
      }),
    );
  }

  async function getMyApiKeys(orgSlug: string): Promise<ApiKey[]> {
    const data = await fetchOptional<{ api_keys: Array<Record<string, unknown>> }>(
      "/api/users/me/api-keys",
      orgSlug,
      {
        api_keys: USE_MOCK_FALLBACK
          ? (MOCK_API_KEYS as unknown as Array<Record<string, unknown>>)
          : [],
      },
    );
    return (data.api_keys ?? []).map((key) =>
      mapApiKey(key as unknown as Parameters<typeof mapApiKey>[0]),
    );
  }

  async function createMyApiKey(orgSlug: string, name: string): Promise<ApiKey> {
    try {
      const key = await fetchApi<Record<string, unknown>>(`/api/users/me/api-keys`, orgSlug, {
        method: "POST",
        body: JSON.stringify({ name }),
      });
      return mapApiKey(key as unknown as Parameters<typeof mapApiKey>[0]);
    } catch (err) {
      if (!USE_MOCK_FALLBACK) {
        throw err;
      }
      return {
        id: `key-${Date.now()}`,
        name,
        prefix: `gv_live_${Math.random().toString(36).slice(2, 8)}`,
        created_at: new Date().toISOString(),
      };
    }
  }

  async function revokeMyApiKey(orgSlug: string, keyId: string): Promise<void> {
    await mutateWithMockNoop(() =>
      fetchApi(`/api/users/me/api-keys/${keyId}`, orgSlug, {
        method: "DELETE",
      }),
    );
  }

  async function deleteProject(orgSlug: string, projectId: string): Promise<void> {
    await mutateWithMockNoop(() =>
      fetchApi(`/api/projects/${projectId}`, orgSlug, {
        method: "DELETE",
      }),
    );
  }

  async function getCurrentRules(orgSlug: string): Promise<RulesetRecord | null> {
    const data = await fetchOptional<{ ruleset: RulesetRecord | null }>(
      "/api/admin/rulesets/current",
      orgSlug,
      { ruleset: null },
    );
    return data.ruleset;
  }

  async function getRulesHistory(orgSlug: string): Promise<RulesetHistoryRecord[]> {
    const data = await fetchOptional<{ history: RulesetHistoryRecord[] }>(
      "/api/admin/rulesets/history",
      orgSlug,
      { history: [] },
    );
    return data.history;
  }

  async function getRulesRevision(orgSlug: string, revision: number): Promise<RulesetRecord> {
    const data = await fetchApi<{ ruleset: RulesetRecord }>(
      `/api/admin/rulesets/${revision}`,
      orgSlug,
    );
    return data.ruleset;
  }

  async function saveRules(orgSlug: string, rules: Record<string, unknown>): Promise<RulesetRecord> {
    return fetchApi<RulesetRecord>("/api/admin/rulesets", orgSlug, {
      method: "POST",
      body: JSON.stringify({ rules }),
    });
  }

  async function rollbackRules(orgSlug: string, revision: number): Promise<RulesetRecord> {
    return fetchApi<RulesetRecord>(`/api/admin/rulesets/${revision}/rollback`, orgSlug, {
      method: "POST",
    });
  }

  /** @deprecated Use getCurrentRules */
  async function getRulesYaml(orgSlug: string): Promise<string> {
    const current = await getCurrentRules(orgSlug);
    if (current?.rules) {
      return rulesToEditorText(current.rules);
    }
    return USE_MOCK_FALLBACK ? MOCK_RULES_YAML : "{\n  \n}\n";
  }

  /** @deprecated Use saveRules */
  async function saveRulesYaml(orgSlug: string, yaml: string): Promise<void> {
    const rules = JSON.parse(yaml) as Record<string, unknown>;
    await saveRules(orgSlug, rules);
  }

  async function getPrompts(
    orgSlug: string,
    params?: { featured?: boolean; category?: string },
  ): Promise<PromptRecord[]> {
    const search = new URLSearchParams();
    if (params?.featured) search.set("featured", "true");
    if (params?.category) search.set("category", params.category);
    const query = search.toString();
    const data = await fetchOptional<{ prompts: PromptRecord[] }>(
      `/api/prompts${query ? `?${query}` : ""}`,
      orgSlug,
      { prompts: [] },
    );
    return data.prompts;
  }

  async function getAdminPrompts(orgSlug: string): Promise<PromptRecord[]> {
    const data = await fetchOptional<{ prompts: PromptRecord[] }>(
      "/api/admin/prompts",
      orgSlug,
      { prompts: [] },
    );
    return data.prompts;
  }

  async function updatePrompt(orgSlug: string, slug: string, content: string): Promise<PromptRecord> {
    return fetchApi<PromptRecord>(`/api/admin/prompts/${slug}`, orgSlug, {
      method: "PUT",
      body: JSON.stringify({ content }),
    });
  }

  async function resetPrompt(orgSlug: string, slug: string): Promise<PromptRecord> {
    return fetchApi<PromptRecord>(`/api/admin/prompts/${slug}`, orgSlug, {
      method: "DELETE",
    });
  }

  async function getGithubSettings(orgSlug: string): Promise<{
    app_id: string;
    private_key_configured: boolean;
    webhook_secret_configured: boolean;
    app_installed: boolean;
    github_org: string;
    repo_tags: string[];
    ci_templates_repo: Record<string, unknown>;
    workflow_runs_cache_ttl_sec: number;
  }> {
    return fetchApi("/api/admin/settings/github", orgSlug);
  }

  async function updateGithubSettings(
    orgSlug: string,
    body: {
      app_id: string;
      private_key?: string;
      webhook_secret?: string;
      clear_webhook_secret?: boolean;
      github_org: string;
      repo_tags: string[];
      ci_templates_repo: Record<string, unknown>;
      workflow_runs_cache_ttl_sec?: number;
    },
  ): Promise<{
    app_id: string;
    private_key_configured: boolean;
    webhook_secret_configured: boolean;
    app_installed: boolean;
    github_org: string;
    repo_tags: string[];
    ci_templates_repo: Record<string, unknown>;
    workflow_runs_cache_ttl_sec: number;
  }> {
    return fetchApi("/api/admin/settings/github", orgSlug, {
      method: "PUT",
      body: JSON.stringify(body),
    });
  }

  async function getOrgConfig(orgSlug: string): Promise<Record<string, unknown>> {
    const data = await fetchOptional<{ settings: Array<{ key: string; value: unknown }> }>(
      "/api/admin/settings",
      orgSlug,
      { settings: [] },
    );
    const settings = Object.fromEntries(data.settings.map((s) => [s.key, s.value]));
    return {
      name: orgSlug,
      slug: orgSlug,
      sso_enabled: false,
      ...settings,
    };
  }

  async function getArgocdSettings(
    orgSlug: string,
  ): Promise<{ url: string; token_configured: boolean; health_cache_ttl_sec: number }> {
    return fetchApi<{ url: string; token_configured: boolean; health_cache_ttl_sec: number }>(
      "/api/admin/settings/argocd",
      orgSlug,
    );
  }

  async function updateArgocdSettings(
    orgSlug: string,
    body: { url: string; token?: string; health_cache_ttl_sec?: number },
  ): Promise<{ url: string; token_configured: boolean; health_cache_ttl_sec: number }> {
    return fetchApi<{ url: string; token_configured: boolean; health_cache_ttl_sec: number }>(
      "/api/admin/settings/argocd",
      orgSlug,
      {
        method: "PUT",
        body: JSON.stringify(body),
      },
    );
  }

  async function getAwsSettings(orgSlug: string): Promise<{
    auth_mode: "access_keys" | "irsa";
    region: string;
    access_key_id: string;
    secret_access_key_configured: boolean;
    bedrock_model_id: string;
    ses_from_email: string;
    features: Record<string, boolean>;
    connection_ok: boolean;
  }> {
    return fetchApi("/api/admin/settings/aws", orgSlug);
  }

  async function updateAwsSettings(
    orgSlug: string,
    body: {
      auth_mode: "access_keys" | "irsa";
      region: string;
      access_key_id?: string;
      secret_access_key?: string;
      bedrock_model_id: string;
      ses_from_email: string;
      features: Record<string, boolean>;
    },
  ): Promise<{
    auth_mode: "access_keys" | "irsa";
    region: string;
    access_key_id: string;
    secret_access_key_configured: boolean;
    bedrock_model_id: string;
    ses_from_email: string;
    features: Record<string, boolean>;
    connection_ok: boolean;
  }> {
    return fetchApi("/api/admin/settings/aws", orgSlug, {
      method: "PUT",
      body: JSON.stringify(body),
    });
  }

  async function testAwsConnection(
    orgSlug: string,
    body: {
      auth_mode: "access_keys" | "irsa";
      region: string;
      access_key_id?: string;
      secret_access_key?: string;
    },
  ): Promise<{ ok: boolean; auth_mode: string; account: string; arn: string }> {
    return fetchApi("/api/admin/settings/aws/test", orgSlug, {
      method: "POST",
      body: JSON.stringify(body),
    });
  }

  async function updateOrgSetting(
    orgSlug: string,
    key: string,
    value: Record<string, unknown>,
  ): Promise<{ key: string; value: unknown }> {
    return fetchApi<{ key: string; value: unknown }>("/api/admin/settings", orgSlug, {
      method: "PUT",
      body: JSON.stringify({ key, value }),
    });
  }

  async function testCiTemplatesRepo(
    orgSlug: string,
    value?: Record<string, unknown>,
  ): Promise<{ ok: boolean; workflow_files: string[]; scaffold_files: string[] }> {
    return fetchApi("/api/admin/settings/ci-templates-repo/test", orgSlug, {
      method: "POST",
      body: JSON.stringify(value ? { value } : {}),
    });
  }

  async function getOrgUsers(orgSlug: string): Promise<OrgUserRecord[]> {
    const data = await fetchApi<{ users: OrgUserRecord[] }>("/api/admin/users", orgSlug);
    return data.users;
  }

  async function createOrgUser(
    orgSlug: string,
    body: {
      email: string;
      first_name: string;
      last_name: string;
      password: string;
      role: string;
    },
  ): Promise<OrgUserRecord> {
    return fetchApi<OrgUserRecord>("/api/admin/users", orgSlug, {
      method: "POST",
      body: JSON.stringify(body),
    });
  }

  async function updateOrgUser(
    orgSlug: string,
    userId: string,
    body: {
      display_name?: string;
      role?: string;
      is_active?: boolean;
      password?: string;
    },
  ): Promise<OrgUserRecord> {
    return fetchApi<OrgUserRecord>(`/api/admin/users/${userId}`, orgSlug, {
      method: "PATCH",
      body: JSON.stringify(body),
    });
  }

  async function getProjectScores(
    orgSlug: string,
    projectId: string,
  ): Promise<ProjectScoresResponse> {
    return fetchApi<ProjectScoresResponse>(`/api/projects/${projectId}/scores`, orgSlug);
  }

  async function getProjectSecurity(
    orgSlug: string,
    projectId: string,
  ): Promise<ProjectSecurityResponse> {
    return fetchApi<ProjectSecurityResponse>(`/api/projects/${projectId}/security`, orgSlug);
  }

  async function getPendingPromotions(orgSlug: string): Promise<AppProject[]> {
    const data = await fetchApi<Array<Record<string, unknown>>>(
      "/api/promotions/pending",
      orgSlug,
    );
    return data.map((project) =>
      mapProject(project as unknown as Parameters<typeof mapProject>[0]),
    );
  }

  async function getPromotionReview(
    orgSlug: string,
    projectId: string,
  ): Promise<PromotionReviewPayload> {
    return fetchApi<PromotionReviewPayload>(`/api/promotions/${projectId}/review`, orgSlug);
  }

  async function requestPromotion(orgSlug: string, projectId: string): Promise<void> {
    await fetchApi(`/api/promotions/${projectId}/request`, orgSlug, { method: "POST" });
  }

  async function approvePromotion(orgSlug: string, projectId: string): Promise<void> {
    await fetchApi(`/api/promotions/${projectId}/approve`, orgSlug, { method: "POST" });
  }

  async function denyPromotion(
    orgSlug: string,
    projectId: string,
    notes: string,
  ): Promise<void> {
    await fetchApi(`/api/promotions/${projectId}/deny`, orgSlug, {
      method: "POST",
      body: JSON.stringify({ notes }),
    });
  }

  async function resolvePromotionDenial(orgSlug: string, projectId: string): Promise<void> {
    await fetchApi(`/api/promotions/${projectId}/resolve-denial`, orgSlug, { method: "POST" });
  }

  return {
    getOrganizations,
    getAccessibleOrganizations,
    createOrganization,
    getProjects,
    getMyProjects,
    getLibraryProjects,
    getProject,
    deleteProject,
    getProjectScores,
    getProjectSecurity,
    getPendingPromotions,
    getPromotionReview,
    requestPromotion,
    approvePromotion,
    denyPromotion,
    resolvePromotionDenial,
    castVote,
    removeVote,
    getOrgToolsProjects,
    getActivity,
    getContributors,
    getTopApps,
    getCurrentUser,
    updateProfile,
    uploadAvatar,
    deleteAvatar,
    fetchAvatarBlob,
    updateUserPreferences,
    getUserProjects,
    getDeployments,
    getFileTree,
    getFileContent,
    getWorkflowRuns,
    getWorkflowRunLogs,
    getApiKeys,
    createApiKey,
    revokeApiKey,
    getMyApiKeys,
    createMyApiKey,
    revokeMyApiKey,
    getCurrentRules,
    getRulesHistory,
    getRulesRevision,
    saveRules,
    rollbackRules,
    getRulesYaml,
    saveRulesYaml,
    getPrompts,
    getAdminPrompts,
    updatePrompt,
    resetPrompt,
    getOrgConfig,
    updateOrgSetting,
    getGithubSettings,
    updateGithubSettings,
    getArgocdSettings,
    updateArgocdSettings,
    getAwsSettings,
    updateAwsSettings,
    testAwsConnection,
    testCiTemplatesRepo,
    getOrgUsers,
    createOrgUser,
    updateOrgUser,
  };
}

export interface RulesetRecord {
  id: string;
  name: string;
  version: string;
  revision: number;
  is_active: boolean;
  source: string;
  created_at: string | null;
  created_by: string | null;
  restored_from_revision: number | null;
  change_note: string | null;
  rules?: Record<string, unknown>;
}

export interface RulesetHistoryRecord {
  id: string;
  name: string;
  version: string;
  revision: number;
  is_active: boolean;
  source: string;
  created_at: string | null;
  created_by: string | null;
  restored_from_revision: number | null;
  change_note: string | null;
}

export interface OrgUserRecord {
  id: string;
  email: string;
  display_name: string;
  role: string;
  is_active: boolean;
  has_password: boolean;
}

export interface ProjectScoresResponse {
  current: {
    security_score: number | null;
    pipeline_score: number | null;
    community_score: number | null;
    composite_score: number | null;
  };
  history: Array<{
    id?: string;
    computed_at: string | null;
    security_score: number | null;
    pipeline_score: number | null;
    community_score: number | null;
    composite_score: number | null;
  }>;
}

export interface SecurityFinding {
  tool: string;
  category: string;
  severity: string;
  rule_id: string;
  file: string;
  line: number | null;
  message: string;
}

export interface ProjectSecurityResponse {
  project_id: string;
  project_name: string;
  submission_id: string | null;
  scanned_at: string | null;
  security_score: number | null;
  composite_score: number | null;
  findings: SecurityFinding[];
  agent_report_markdown: string;
  report: Record<string, unknown>;
}

export type { ThemePreference };
