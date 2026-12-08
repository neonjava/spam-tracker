import { Interaction, MessageFlags } from 'discord.js';
import type { Command } from '../commands/types';
import { handleAppeal, isAppeal } from '../services/appeal';
import { failure } from '../utils/embeds';
import { logger } from '../utils/logger';

export function onInteraction(commands: Command[]) {
  const byName = new Map(commands.map((command) => [command.data.name, command]));

  return async (interaction: Interaction): Promise<void> => {
    try {
      if (interaction.isButton() && isAppeal(interaction.customId)) {
        await handleAppeal(interaction);
      } else if (interaction.isChatInputCommand() && interaction.inCachedGuild()) {
        await byName.get(interaction.commandName)?.execute(interaction);
      }
    } catch (error) {
      logger.error('Interaction failed', error);
      if (!interaction.isRepliable()) return;

      const reply = {
        embeds: [failure("The request failed. Check the bot's permissions and try again.")],
      };
      const send =
        interaction.deferred || interaction.replied
          ? interaction.followUp({ ...reply, flags: MessageFlags.Ephemeral })
          : interaction.reply({ ...reply, flags: MessageFlags.Ephemeral });
      await send.catch((sendError) => logger.error('Could not report the failure', sendError));
    }
  };
}
