import dotenv from 'dotenv';

export interface Config {
  discordToken: string;
  clientId: string;
  trapChannelName: string;
  timeoutMinutes: number;
  cleanupMinutes: number;
  sourceUrl: string;
  /** The dashboard is disabled when this is undefined. */
  dashboardPort?: number;
}

type Env = Record<string, string | undefined>;

const MAX_TIMEOUT_MINUTES = 28 * 24 * 60; // Discord's own limit

function integer(env: Env, name: string, fallback: number, max: number): number {
  const raw = env[name]?.trim();
  if (!raw) return fallback;
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 1 || value > max) {
    throw new Error(`${name} must be a whole number from 1 to ${max}, got "${raw}"`);
  }
  return value;
}

export function parseConfig(env: Env): Config {
  const missing = ['DISCORD_TOKEN', 'CLIENT_ID', 'DATABASE_URL'].filter((name) => !env[name]);
  if (missing.length > 0) {
    throw new Error(`Missing environment variables: ${missing.join(', ')}. See .env.example.`);
  }

  return {
    discordToken: env.DISCORD_TOKEN!,
    clientId: env.CLIENT_ID!,
    trapChannelName: env.TRAP_CHANNEL_NAME?.trim() || 'dont-msg-or-upload-here',
    timeoutMinutes: integer(env, 'TIMEOUT_MINUTES', 120, MAX_TIMEOUT_MINUTES),
    cleanupMinutes: integer(env, 'CLEANUP_MINUTES', 20, 24 * 60),
    sourceUrl: env.SOURCE_URL?.trim() || 'https://github.com/neonjava/spam-tracker',
    dashboardPort: env.DASHBOARD_PORT?.trim() ? integer(env, 'DASHBOARD_PORT', 0, 65535) : undefined,
  };
}

export function loadConfig(): Config {
  dotenv.config();
  return parseConfig(process.env);
}
