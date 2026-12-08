import { ChannelType, Guild, PermissionFlagsBits } from 'discord.js';
import { guildStore } from '../services/guildStore';
import { welcome } from '../utils/embeds';
import { logger } from '../utils/logger';

export async function onGuildJoin(guild: Guild): Promise<void> {
  logger.info(`Joined guild ${guild.name} (${guild.id})`);
  try {
    const bot = await guild.members.fetchMe();
    const channel = [guild.systemChannel, ...guild.channels.cache.values()].find(
      (candidate) =>
        candidate?.type === ChannelType.GuildText &&
        candidate.permissionsFor(bot).has([PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages]),
    );
    if (channel?.isSendable()) await channel.send({ embeds: [welcome()] });
  } catch (error) {
    logger.error(`Could not greet guild ${guild.id}`, error);
  }
}

export async function onGuildLeave(guild: Guild): Promise<void> {
  logger.info(`Left guild ${guild.name} (${guild.id})`);
  await guildStore.remove(guild.id).catch((error) => logger.error(`Could not remove guild ${guild.id}`, error));
}
