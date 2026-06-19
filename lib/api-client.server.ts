import "server-only";

import { createApiClient } from "./api-create-client";
import { getServerApiHeaders } from "./api-headers.server";

export const {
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
  getCurrentRules,
  getRulesHistory,
  getRulesYaml,
  getPrompts,
  getAdminPrompts,
  updatePrompt,
  resetPrompt,
  getOrgConfig,
} = createApiClient(getServerApiHeaders);

export type { ThemePreference } from "./api-create-client";
