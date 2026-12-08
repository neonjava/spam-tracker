import { describe, expect, it } from 'vitest';
import { renderStatus } from '../src/dashboard/server';

describe('renderStatus', () => {
  it('escapes the bot name', () => {
    const html = renderStatus({ online: true, botName: '<script>', servers: 1, protectedServers: 1, uptimeSeconds: 5, memoryMb: 80 });
    expect(html).not.toContain('<script>');
    expect(html).toContain('under a minute');
  });
});
