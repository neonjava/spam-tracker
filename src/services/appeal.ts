import { ActionRowBuilder, ButtonBuilder, ButtonInteraction, ButtonStyle, MessageFlags } from 'discord.js';
import { timeoutLifted } from '../utils/embeds';
import { logger } from '../utils/logger';

const PREFIX = 'untimeout';

/**
 * The button id records when the bot's timeout ends, so it can only lift that
 * exact timeout and never one a moderator applied later.
 */
export function appealButton(guildId: string, timeoutUntil: number) {
  return new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setCustomId(`${PREFIX}:${guildId}:${timeoutUntil}`)
      .setLabel('Remove timeout')
      .setStyle(ButtonStyle.Success),
  );
}

export function isAppeal(customId: string): boolean {
  return customId.startsWith(`${PREFIX}:`);
}

export async function handleAppeal(interaction: ButtonInteraction): Promise<void> {
  const [, guildId, until] = interaction.customId.split(':');
  const refuse = (content: string) => interaction.reply({ content, flags: MessageFlags.Ephemeral });

  const guild = interaction.client.guilds.cache.get(guildId);
  const member = await guild?.members.fetch({ user: interaction.user.id, force: true }).catch(() => null);
  if (!guild || !member) {
    await refuse('You are no longer in that server, or the bot has left it.');
    return;
  }

  if (member.isCommunicationDisabled()) {
    if (member.communicationDisabledUntilTimestamp !== Number(until)) {
      await refuse('Your current timeout was not set by this notice. Please contact the moderators.');
      return;
    }
    await member.timeout(null, 'Lifted by the member from the spam trap notice');
    logger.info(`${member.user.tag} lifted their trap timeout in guild ${guild.id}`);
  }

  await interaction.update({ embeds: [timeoutLifted(guild.name)], components: [], files: [] });
}
