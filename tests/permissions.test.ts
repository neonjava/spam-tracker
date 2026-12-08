import { describe, expect, it } from 'vitest';
import { outranks, timeoutBlocker } from '../src/utils/permissions';
import { member } from './helpers';

describe('timeoutBlocker', () => {
  const bot = member('bot', 10);

  it('allows a member below the bot', () => expect(timeoutBlocker(bot, member('u', 5))).toBeNull());
  it('blocks the owner', () => expect(timeoutBlocker(bot, member('owner', 1))).toMatch('owns'));
  it('blocks administrators', () => expect(timeoutBlocker(bot, member('u', 1, { admin: true }))).toMatch('administrator'));
  it('blocks an equal or higher role', () => expect(timeoutBlocker(bot, member('u', 10))).toMatch('role'));
});

describe('outranks', () => {
  it('stops a moderator acting on a higher or equal member', () => {
    expect(outranks(member('mod', 5), member('admin', 9))).toBe(false);
    expect(outranks(member('mod', 5), member('peer', 5))).toBe(false);
  });

  it('allows acting downwards, on yourself, and as the owner', () => {
    const moderator = member('mod', 5);
    expect(outranks(moderator, member('u', 1))).toBe(true);
    expect(outranks(moderator, moderator)).toBe(true);
    expect(outranks(member('owner', 0), member('admin', 9))).toBe(true);
  });
});
