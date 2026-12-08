import { describe, expect, it } from 'vitest';
import { parseConfig } from '../src/config';

const required = { DISCORD_TOKEN: 't', CLIENT_ID: 'c', DATABASE_URL: 'file:./x.db' };

describe('parseConfig', () => {
  it('applies defaults and leaves the dashboard off', () => {
    expect(parseConfig(required)).toMatchObject({ timeoutMinutes: 120, cleanupMinutes: 20, dashboardPort: undefined });
  });

  it('names every missing variable', () => {
    expect(() => parseConfig({})).toThrow('DISCORD_TOKEN, CLIENT_ID, DATABASE_URL');
  });

  it.each(['0', '1.5', 'two hours', '40321'])('rejects TIMEOUT_MINUTES=%s', (value) => {
    expect(() => parseConfig({ ...required, TIMEOUT_MINUTES: value })).toThrow('TIMEOUT_MINUTES');
  });
});
