import { InteractionContextType, MessageFlags, PermissionFlagsBits, SlashCommandBuilder } from 'discord.js';
import type { Config } from '../config';
import { deleteRecentMessages } from '../services/cleanup';
import type { MessageTracker } from '../services/messageTracker';
import { failure, removed } from '../utils/embeds';
import { logger } from '../utils/logger';
import { outranks } from '../utils/permissions';
import type { Command } from './types';

export const removeCommand = (tracker: MessageTracker, config: Config): Command => ({
  data: new SlashCommandBuilder()
    .setName('remove')
    .setDescription("Delete a member's recent messages in every channel")
    .setContexts(InteractionContextType.Guild)
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
    .addUserOption((option) => option.setName('user').setDescription('Whose messages to delete').setRequired(true)),

  async execute(interaction) {
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });
    const user = interaction.options.getUser('user', true);

    // Someone who already left the server has no roles to compare.
    const target = await interaction.guild.members.fetch(user.id).catch(() => null);
    if (target && !outranks(interaction.member, target)) {
      await interaction.editReply({ embeds: [failure('You can only remove messages from members ranked below you.')] });
      return;
    }

    const count = await deleteRecentMessages(tracker, interaction.guild, user.id);
    logger.info(`/remove by ${interaction.user.id}: ${count} messages from ${user.id} in guild ${interaction.guild.id}`);
    await interaction.editReply({ embeds: [removed(user.id, count, config)] });
  },
});
