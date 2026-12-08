import { describe, expect, it, vi } from 'vitest';
import { handleAppeal } from '../src/services/appeal';

function press(timeoutUntil: number | null) {
  const member = {
    user: { tag: 'u' },
    isCommunicationDisabled: () => timeoutUntil !== null,
    communicationDisabledUntilTimestamp: timeoutUntil,
    timeout: vi.fn(),
  };
  const guild = { id: 'g1', name: 'Guild', members: { fetch: vi.fn(async () => member) } };
  const interaction: any = {
    customId: 'untimeout:g1:1000',
    user: { id: 'u1' },
    client: { guilds: { cache: new Map([['g1', guild]]) } },
    reply: vi.fn(),
    update: vi.fn(),
  };
  return { interaction, member };
}

describe('handleAppeal', () => {
  it('lifts the timeout the bot set', async () => {
    const { interaction, member } = press(1000);
    await handleAppeal(interaction);
    expect(member.timeout).toHaveBeenCalledWith(null, expect.any(String));
    expect(interaction.update).toHaveBeenCalled();
  });

  it('refuses to lift a different timeout', async () => {
    const { interaction, member } = press(9999);
    await handleAppeal(interaction);
    expect(member.timeout).not.toHaveBeenCalled();
    expect(interaction.reply).toHaveBeenCalled();
  });

  it('does nothing to a member who is not timed out', async () => {
    const { interaction, member } = press(null);
    await handleAppeal(interaction);
    expect(member.timeout).not.toHaveBeenCalled();
    expect(interaction.update).toHaveBeenCalled();
  });
});
