import type { Message } from 'discord.js';
import { guildStore } from '../services/guildStore';
import type { MessageTracker } from '../services/messageTracker';
import type { Trap } from '../services/trap';
import { logger } from '../utils/logger';

export function onMessage(tracker: MessageTracker, trap: Trap) {
  return async (message: Message): Promise<void> => {
    // The bot's own warning lives in the trap channel and must stay there.
    if (!message.inGuild() || message.author.id === message.client.user.id) return;

    tracker.track({
      guildId: message.guildId,
      channelId: message.channelId,
      messageId: message.id,
      authorId: message.author.id,
      createdTimestamp: message.createdTimestamp,
    });

    try {
      if ((await guildStore.trapChannelId(message.guildId)) === message.channelId) {
        await trap.spring(message);
      }
    } catch (error) {
      logger.error(`Could not process message ${message.id}`, error);
    }
  };
}
