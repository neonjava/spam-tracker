import { GuildMember, PermissionFlagsBits, PermissionsBitField } from 'discord.js';

/**
 * Everything the invite link asks for. The reaction and thread permissions are
 * here because Discord only lets a bot deny permissions that it holds itself.
 */
export const BOT_PERMISSIONS = new PermissionsBitField([
  PermissionFlagsBits.ViewChannel,
  PermissionFlagsBits.SendMessages,
  PermissionFlagsBits.EmbedLinks,
  PermissionFlagsBits.AttachFiles,
  PermissionFlagsBits.ReadMessageHistory,
  PermissionFlagsBits.ManageMessages,
  PermissionFlagsBits.ManageChannels,
  PermissionFlagsBits.ModerateMembers,
  PermissionFlagsBits.AddReactions,
  PermissionFlagsBits.CreatePublicThreads,
  PermissionFlagsBits.CreatePrivateThreads,
]);

export function missingPermissions(bot: GuildMember): string[] {
  return bot.permissions.missing(BOT_PERMISSIONS);
}

/** Returns why the bot cannot time this member out, or null if it can. */
export function timeoutBlocker(bot: GuildMember, target: GuildMember): string | null {
  if (target.id === target.guild.ownerId) return 'the member owns the server';
  if (target.permissions.has(PermissionFlagsBits.Administrator)) return 'the member is an administrator';
  if (target.roles.highest.position >= bot.roles.highest.position) {
    return "the member's top role is not below the bot's role";
  }
  if (!bot.permissions.has(PermissionFlagsBits.ModerateMembers)) return 'the bot lacks Moderate Members';
  return null;
}

/** A moderator may only act on themselves or on members ranked below them. */
export function outranks(moderator: GuildMember, target: GuildMember): boolean {
  if (moderator.id === target.id || moderator.id === moderator.guild.ownerId) return true;
  if (target.id === target.guild.ownerId) return false;
  return moderator.roles.highest.position > target.roles.highest.position;
}
