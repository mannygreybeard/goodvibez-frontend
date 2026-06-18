import "server-only";

import { createApiClient } from "./api-create-client";
import { getServerApiHeaders } from "./api-headers.server";

export const {
  getOrganizations,
  createOrganization,
  getProjects,
  getProject,
  deleteProject,
  getTrendingProjects,
  getLatestProjects,
  getPopularProjects,
  getOrgToolsProjects,
  getActivity,
  getContributors,
  getTopApps,
  getCurrentUser,
  updateUserPreferences,
  getUserProjects,
  getDeployments,
  getFileTree,
  getApiKeys,
  createApiKey,
  revokeApiKey,
  getRulesYaml,
  saveRulesYaml,
  getOrgConfig,
} = createApiClient(getServerApiHeaders);

export type { ThemePreference } from "./api-create-client";
