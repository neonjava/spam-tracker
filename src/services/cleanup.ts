import type { Guild } from 'discord.js';
import { logger } from '../utils/logger';
import type { MessageTracker, TrackedMessage } from './messageTracker';

const BULK_DELETE_LIMIT = 100;

/** Deletes a user's tracked messages and returns how many were removed. */
export async function deleteRecentMessages(
  tracker: MessageTracker,
  guild: Guild,
  userId: string,
  skipChannelId?: string,
): Promise<number> {
  const byChannel = new Map<string, TrackedMessage[]>();
  for (const message of tracker.recentBy(guild.id, userId)) {
    if (message.channelId === skipChannelId) continue;
    byChannel.set(message.channelId, [...(byChannel.get(message.channelId) ?? []), message]);
  }

  let deleted = 0;
  for (const [channelId, messages] of byChannel) {
    try {
      const channel = await guild.channels.fetch(channelId);
      if (!channel?.isTextBased()) continue;

      const ids = messages.map((message) => message.messageId);
      for (let start = 0; start < ids.length; start += BULK_DELETE_LIMIT) {
        const batch = ids.slice(start, start + BULK_DELETE_LIMIT);
        deleted += (await channel.bulkDelete(batch, true)).size;
        tracker.forget(guild.id, new Set(batch));
      }
    } catch (error) {
      logger.error(`Could not delete messages in channel ${channelId} of guild ${guild.id}`, error);
    }
  }
  return deleted;
}
