import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BOT_PERMISSIONS } from '../src/utils/permissions';

describe('invite links', () => {
  it.each(['README.md', 'docs/index.html'])('%s asks for the permissions the bot checks', (file) => {
    expect(readFileSync(file, 'utf8')).toContain(BOT_PERMISSIONS.bitfield.toString());
  });
});
