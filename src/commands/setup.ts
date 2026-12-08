import {
  ChannelType,
  InteractionContextType,
  PermissionFlagsBits,
  SlashCommandBuilder,
} from 'discord.js';
import type { Config } from '../config';
import { guildStore } from '../services/guildStore';
import { alreadySetUp, failure, setupDone, trapWarning } from '../utils/embeds';
import { missingPermissions } from '../utils/permissions';
import type { Command } from './types';

export const setupCommand = (config: Config): Command => ({
  data: new SlashCommandBuilder()
    .setName('setup')
    .setDescription('Create the spam trap channel')
    .setContexts(InteractionContextType.Guild)
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction) {
    await interaction.deferReply();
    const { guild } = interaction;
    const bot = await guild.members.fetchMe();

    const missing = missingPermissions(bot);
    if (missing.length > 0) {
      await interaction.editReply({
        embeds: [failure(`Give the bot these permissions and try again: ${missing.join(', ')}`)],
      });
      return;
    }

    const existingId = await guildStore.trapChannelId(guild.id);
    if (existingId && (await guild.channels.fetch(existingId).catch(() => null))) {
      await interaction.editReply({ embeds: [alreadySetUp(existingId)] });
      return;
    }

    const channel = await guild.channels.create({
      name: config.trapChannelName,
      type: ChannelType.GuildText,
      topic: '🚫 Spam trap. Do not send messages here.',
      reason: 'Spam Tracker setup',
      permissionOverwrites: [
        {
          id: guild.roles.everyone.id,
          allow: [
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.SendMessages,
            PermissionFlagsBits.ReadMessageHistory,
          ],
          deny: [
            PermissionFlagsBits.AddReactions,
            PermissionFlagsBits.CreatePublicThreads,
            PermissionFlagsBits.CreatePrivateThreads,
          ],
        },
        {
          id: bot.id,
          allow: [
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.SendMessages,
            PermissionFlagsBits.EmbedLinks,
            PermissionFlagsBits.AttachFiles,
            PermissionFlagsBits.ReadMessageHistory,
            PermissionFlagsBits.ManageMessages,
          ],
        },
      ],
    });

    await guildStore.setTrapChannel(guild.id, channel.id);
    await channel.send(trapWarning(config));
    await interaction.editReply({ embeds: [setupDone(channel.id, config)] });
  },
});
