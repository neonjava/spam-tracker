import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MessageTracker } from '../src/services/messageTracker';
import { Trap } from '../src/services/trap';
import { config, member } from './helpers';

function setup({ authorIsBot = false, position = 1 } = {}) {
  const target = member('u1', position);
  target.timeout = vi.fn(async () => ({ communicationDisabledUntilTimestamp: 5000 }));
  target.send = vi.fn(async () => {});
  const guild = {
    id: 'g1',
    ownerId: 'owner',
    name: 'Guild',
    members: { fetch: vi.fn(async () => target), fetchMe: vi.fn(async () => member('bot', 10)) },
  };
  target.guild = guild;
  const message: any = { guild, channelId: 'trap', author: { id: 'u1', tag: 'u1', bot: authorIsBot }, delete: vi.fn(async () => {}) };
  return { target, message, trap: new Trap(new MessageTracker(60_000), config) };
}

describe('Trap', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  it('deletes, times out and notifies a member', async () => {
    const { target, message, trap } = setup();
    await trap.spring(message);
    expect(message.delete).toHaveBeenCalled();
    expect(target.timeout).toHaveBeenCalledWith(120 * 60_000, expect.any(String));
    expect(target.send).toHaveBeenCalled();
  });

  it('only deletes messages from bots', async () => {
    const { target, message, trap } = setup({ authorIsBot: true });
    await trap.spring(message);
    expect(message.delete).toHaveBeenCalled();
    expect(target.timeout).not.toHaveBeenCalled();
  });

  it('sends no notice when the member cannot be timed out', async () => {
    const { target, message, trap } = setup({ position: 20 });
    await trap.spring(message);
    expect(target.timeout).not.toHaveBeenCalled();
    expect(target.send).not.toHaveBeenCalled();
  });

  it('acts once on a burst of messages', async () => {
    const { target, message, trap } = setup();
    await Promise.all([trap.spring(message), trap.spring(message)]);
    expect(message.delete).toHaveBeenCalledTimes(2);
    expect(target.timeout).toHaveBeenCalledTimes(1);
  });
});
