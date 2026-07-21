const trimTrailingSlash = (value) => value.replace(/\/+$/, "");

const ensureLeadingSlash = (value = "/") =>
  value.startsWith("/") ? value : `/${value}`;

const apiBaseUrl = trimTrailingSlash(
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000",
);

const appBaseUrl = trimTrailingSlash(
  import.meta.env.VITE_APP_URL || "http://localhost:5173",
);

export const envConfig = {
  apiBaseUrl,
  appBaseUrl,
  apiBasePath: `${apiBaseUrl}/api`,
  socketUrl: apiBaseUrl,
};

export const apiRoutes = {
  auth: `${envConfig.apiBasePath}/auth`,
  admin: `${envConfig.apiBasePath}/admin`,
  flows: `${envConfig.apiBasePath}/flows`,
  logs: `${envConfig.apiBasePath}/logs`,
  projects: `${envConfig.apiBasePath}/projects`,
};

export const buildApiDocsUrl = (ownerUsername, projectSlug) =>
  `${envConfig.apiBasePath}/docs/${ownerUsername}/${projectSlug}`;

export const buildProjectRuntimeUrl = (
  username,
  projectSlug,
  path = "/",
) => `${envConfig.apiBaseUrl}/${username}/${projectSlug}${ensureLeadingSlash(path)}`;

export const buildProjectApiUrl = (projectId) =>
  `${apiRoutes.projects}/${projectId}`;
