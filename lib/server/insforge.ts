import { createAdminClient, type InsForgeClient } from '@insforge/sdk';

/**
 * Server-only InsForge admin client (INSFORGE_SERVICE_KEY). Never import this
 * from a Client Component — the service key must never reach the browser.
 */

const PLACEHOLDER = /your-app|placeholder|example\.com|x{6,}|^ik_service_x+$/i;

interface AdminConfig {
  baseUrl: string;
  apiKey: string;
}

function adminConfig(): AdminConfig | null {
  const baseUrl = (process.env.NEXT_PUBLIC_INSFORGE_URL ?? '').trim();
  const apiKey = (process.env.INSFORGE_SERVICE_KEY ?? '').trim();
  if (!baseUrl || !apiKey) return null;
  if (!/^https?:\/\//.test(baseUrl)) return null;
  if (PLACEHOLDER.test(baseUrl) || PLACEHOLDER.test(apiKey)) return null;
  return { baseUrl, apiKey };
}

export function hasInsforgeAdmin(): boolean {
  return adminConfig() !== null;
}

const g = globalThis as unknown as {
  __cinderInsforgeAdmin?: { key: string; client: InsForgeClient } | null;
};

export function insforgeAdmin(): InsForgeClient | null {
  const cfg = adminConfig();
  if (!cfg) return null;
  const key = `${cfg.baseUrl}|${cfg.apiKey}`;
  if (g.__cinderInsforgeAdmin?.key === key) return g.__cinderInsforgeAdmin.client;
  const client = createAdminClient({ baseUrl: cfg.baseUrl, apiKey: cfg.apiKey });
  g.__cinderInsforgeAdmin = { key, client };
  return client;
}
