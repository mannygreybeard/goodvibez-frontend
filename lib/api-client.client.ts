"use client";

import { createApiClient } from "./api-create-client";
import { getClientApiHeaders } from "./api-headers.client";

export const {
  getOrganizations,
  createOrganization,
  getProjects,
  getProject,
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
  updateOrgSetting,
  getOrgUsers,
  createOrgUser,
  updateOrgUser,
} = createApiClient(getClientApiHeaders);

export type { ThemePreference, OrgUserRecord } from "./api-create-client";
