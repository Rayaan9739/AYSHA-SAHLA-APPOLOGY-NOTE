import type { SurpriseConfig } from './surpriseConfig';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');

export function apiUrl(path: string): string {
  return `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

export async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(apiUrl(path), init);
  } catch {
    throw new Error('Unable to reach the backend. Check VITE_API_BASE_URL and try again.');
  }
  const result: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      result && typeof result === 'object' && 'error' in result &&
      typeof result.error === 'string'
        ? result.error
        : `Request failed (${response.status}).`;
    throw new Error(message);
  }
  return result as T;
}

export async function fetchSharedConfig(): Promise<{
  config: SurpriseConfig;
  hasSavedConfig: boolean;
}> {
  const result = await requestJson<{
    config: SurpriseConfig | string;
    hasSavedConfig: boolean;
  }>('/api/config');
  return {
    config:
      typeof result.config === 'string'
        ? (JSON.parse(result.config) as SurpriseConfig)
        : result.config,
    hasSavedConfig: result.hasSavedConfig,
  };
}

export async function saveSharedConfig(config: SurpriseConfig): Promise<void> {
  await requestJson('/api/config', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ config }),
  });
}

