import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MessageTracker } from '../src/services/messageTracker';

const message = (messageId: string, authorId = 'u1', guildId = 'g1') => ({
  guildId,
  channelId: 'c1',
  messageId,
  authorId,
  createdTimestamp: Date.now(),
});

describe('MessageTracker', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('returns only the author’s messages in that guild', () => {
    const tracker = new MessageTracker(1000);
    tracker.track(message('m1'));
    tracker.track(message('m2', 'u2'));
    tracker.track(message('m3', 'u1', 'g2'));
    expect(tracker.recentBy('g1', 'u1').map((m) => m.messageId)).toEqual(['m1']);
  });

  it('drops messages older than the retention window', () => {
    const tracker = new MessageTracker(1000);
    tracker.track(message('m1'));
    vi.advanceTimersByTime(1001);
    expect(tracker.recentBy('g1', 'u1')).toEqual([]);
    tracker.prune();
    expect(tracker.recentBy('g1', 'u1')).toEqual([]);
  });

  it('forgets deleted messages', () => {
    const tracker = new MessageTracker(1000);
    tracker.track(message('m1'));
    tracker.track(message('m2'));
    tracker.forget('g1', new Set(['m1']));
    expect(tracker.recentBy('g1', 'u1').map((m) => m.messageId)).toEqual(['m2']);
  });
});
