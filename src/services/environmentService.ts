// Environment configurations
export interface Environment {
  id: string;
  name: string;
  apiBaseUrl: string;
}

export const ENVIRONMENTS: Environment[] = [
  {
    id: 'dev',
    name: 'Dev',
    apiBaseUrl: 'https://stage2-medscribe-server-sand.carescribe.health/billing',
  },
  {
    id: 'stage',
    name: 'Stage',
    apiBaseUrl: 'https://stage-server.carescribe.health/billing',
  },
  {
    id: 'multilingual',
    name: 'Multilingual',
    apiBaseUrl: 'https://multi-lingual-server.carescribe.health/billing',
  },
  {
    id: 'production',
    name: 'Production',
    apiBaseUrl: 'https://medscribe-server.medscribe.in/billing',
  },
  {
    id: 'app3',
    name: 'App3',
    apiBaseUrl: 'https://stage3-medscribe-server-sand.medscribe.in/billing',
  },
];

const ENVIRONMENT_STORAGE_KEY = 'carescribe_dashboard_environment';

/**
 * Get the currently selected environment
 */
export function getSelectedEnvironment(): Environment {
  // Check localStorage first
  const stored = localStorage.getItem(ENVIRONMENT_STORAGE_KEY);
  if (stored) {
    const env = ENVIRONMENTS.find(e => e.id === stored);
    if (env) {
      return env;
    }
  }

  // Default to stage if nothing is stored
  return ENVIRONMENTS.find(e => e.id === 'stage') || ENVIRONMENTS[0];
}

/**
 * Set the selected environment
 */
export function setSelectedEnvironment(environmentId: string): void {
  const env = ENVIRONMENTS.find(e => e.id === environmentId);
  if (env) {
    localStorage.setItem(ENVIRONMENT_STORAGE_KEY, environmentId);
  } else {
    console.warn(`Unknown environment ID: ${environmentId}`);
  }
}

/**
 * Get the API base URL for the current environment
 * Falls back to .env variable if set, otherwise uses selected environment
 */
export function getApiBaseUrl(): string {
  // Check if .env variable is set (takes priority for explicit configuration)
  const envUrl = import.meta.env.VITE_API_BASE_URL;
  if (envUrl) {
    return envUrl;
  }

  // Use selected environment
  return getSelectedEnvironment().apiBaseUrl;
}

/**
 * Get all available environments
 */
export function getEnvironments(): Environment[] {
  return ENVIRONMENTS;
}

