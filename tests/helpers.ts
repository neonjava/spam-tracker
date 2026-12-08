import { vi } from 'vitest';
import { parseConfig } from '../src/config';

export const config = parseConfig({ DISCORD_TOKEN: 't', CLIENT_ID: 'c', DATABASE_URL: 'file:./x.db' });

export function member(id: string, position: number, { admin = false, ownerId = 'owner' } = {}): any {
  return {
    id,
    guild: { ownerId },
    user: { tag: id },
    roles: { highest: { position } },
    permissions: { has: vi.fn((flag: bigint) => (flag === 8n ? admin : true)) },
  };
}
