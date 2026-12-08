import { InteractionContextType, MessageFlags, SlashCommandBuilder } from 'discord.js';
import type { Config } from '../config';
import { help } from '../utils/embeds';
import type { Command } from './types';

export const helpCommand = (config: Config): Command => ({
  data: new SlashCommandBuilder()
    .setName('help')
    .setDescription('Show what the bot does')
    .setContexts(InteractionContextType.Guild),

  async execute(interaction) {
    await interaction.reply({ embeds: [help(config)], flags: MessageFlags.Ephemeral });
  },
});
