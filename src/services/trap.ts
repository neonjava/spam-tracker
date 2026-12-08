import type { GuildMember, Message } from 'discord.js';
import type { Config } from '../config';
import { timeoutNotice } from '../utils/embeds';
import { logger } from '../utils/logger';
import { timeoutBlocker } from '../utils/permissions';
import { appealButton } from './appeal';
import { deleteRecentMessages } from './cleanup';
import type { MessageTracker } from './messageTracker';

/** What happens when someone posts in the trap channel. */
export class Trap {
  /** Members being handled right now, so a burst of messages is acted on once. */
  private readonly busy = new Set<string>();

  constructor(
    private readonly tracker: MessageTracker,
    private readonly config: Config,
  ) {}

  async spring(message: Message<true>): Promise<void> {
    await message.delete().catch((error) => logger.error('Could not delete a trap message', error));
    if (message.author.bot) return;

    const { guild, author } = message;
    const key = `${guild.id}:${author.id}`;
    if (this.busy.has(key)) return;
    this.busy.add(key);

    try {
      const member = await guild.members.fetch(author.id).catch(() => null);
      if (!member) return;

      const timeoutUntil = await this.timeout(member);
      const deleted = await deleteRecentMessages(this.tracker, guild, member.id, message.channelId);

      if (timeoutUntil) {
        await member
          .send({ ...timeoutNotice(guild.name, this.config), components: [appealButton(guild.id, timeoutUntil)] })
          .catch(() => logger.warn(`Could not DM ${author.tag}; their DMs are probably closed`));
      }

      logger.info(
        `Trap: ${author.tag} (${author.id}) in guild ${guild.id}, ` +
          `timed out: ${timeoutUntil ? 'yes' : 'no'}, other messages deleted: ${deleted}`,
      );
    } finally {
      this.busy.delete(key);
    }
  }

  /** Returns when the timeout ends, or null if the member could not be timed out. */
  private async timeout(member: GuildMember): Promise<number | null> {
    const bot = await member.guild.members.fetchMe();
    const blocker = timeoutBlocker(bot, member);
    if (blocker) {
      logger.warn(`Cannot time out ${member.user.tag}: ${blocker}`);
      return null;
    }

    try {
      const updated = await member.timeout(this.config.timeoutMinutes * 60_000, 'Posted in the spam trap channel');
      return updated.communicationDisabledUntilTimestamp;
    } catch (error) {
      logger.error(`Failed to time out ${member.user.tag}`, error);
      return null;
    }
  }
}
