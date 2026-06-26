import "server-only";

import { cache } from "react";

import { createApiClient } from "./api-create-client";
import { getServerApiHeaders } from "./api-headers.server";

const client = createApiClient(getServerApiHeaders);

export const getCurrentUser = cache(client.getCurrentUser);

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
  getPendingPromotions,
  getPromotionReview,
  getOrgToolsProjects,
  getActivity,
  getContributors,
  getTopApps,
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
} = client;

export type { ThemePreference } from "./api-create-client";
