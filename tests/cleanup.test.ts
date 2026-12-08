import { describe, expect, it, vi } from 'vitest';
import { deleteRecentMessages } from '../src/services/cleanup';
import { MessageTracker } from '../src/services/messageTracker';

function track(tracker: MessageTracker, channelId: string, messageId: string) {
  tracker.track({ guildId: 'g1', channelId, messageId, authorId: 'u1', createdTimestamp: Date.now() });
}

function guildWith(bulkDelete: (ids: string[]) => Promise<{ size: number }>): any {
  return { id: 'g1', channels: { fetch: vi.fn(async () => ({ isTextBased: () => true, bulkDelete })) } };
}

describe('deleteRecentMessages', () => {
  it('deletes in batches of 100 and skips the trap channel', async () => {
    const tracker = new MessageTracker(60_000);
    for (let i = 0; i < 150; i++) track(tracker, 'c1', `m${i}`);
    track(tracker, 'trap', 't1');
    const bulkDelete = vi.fn(async (ids: string[]) => ({ size: ids.length }));

    expect(await deleteRecentMessages(tracker, guildWith(bulkDelete), 'u1', 'trap')).toBe(150);
    expect(bulkDelete.mock.calls.map(([ids]) => ids.length)).toEqual([100, 50]);
    expect(tracker.recentBy('g1', 'u1').map((m) => m.messageId)).toEqual(['t1']);
  });

  it('carries on when one channel fails', async () => {
    const tracker = new MessageTracker(60_000);
    track(tracker, 'locked', 'm1');
    track(tracker, 'open', 'm2');
    const bulkDelete = vi.fn(async (ids: string[]) => {
      if (ids.includes('m1')) throw new Error('Missing Permissions');
      return { size: ids.length };
    });
    vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(await deleteRecentMessages(tracker, guildWith(bulkDelete), 'u1')).toBe(1);
  });
});
