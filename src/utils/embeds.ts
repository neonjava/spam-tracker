import path from 'node:path';
import { AttachmentBuilder, EmbedBuilder } from 'discord.js';
import type { Config } from '../config';
import { formatMinutes } from './duration';

const COLORS = { info: 0xc6a258, success: 0x4e8a6a, danger: 0xb0605a };

// Resolves to <project>/assets from both src/utils and dist/utils.
const WARNING_IMAGE = path.resolve(__dirname, '../../assets/trap-warning.png');

const ROLE_TIP = {
  name: 'Check the role order',
  value:
    'In **Server Settings > Roles**, place the bot\'s role above regular members and below staff, ' +
    'otherwise it cannot time anyone out.',
};

function embed(color: number, title: string, description: string): EmbedBuilder {
  return new EmbedBuilder().setColor(color).setTitle(title).setDescription(description);
}

function withWarningImage(message: EmbedBuilder) {
  return {
    embeds: [message.setImage('attachment://warning.png')],
    files: [new AttachmentBuilder(WARNING_IMAGE, { name: 'warning.png' })],
  };
}

export function trapWarning({ timeoutMinutes, cleanupMinutes }: Config) {
  return withWarningImage(
    embed(
      COLORS.danger,
      '🚫 Do not message or upload here',
      'This channel is a trap for spam bots and hijacked accounts.\n\n' +
        `Posting anything here gets you a ${formatMinutes(timeoutMinutes)} timeout and removes ` +
        `your messages from the last ${formatMinutes(cleanupMinutes)}.`,
    ),
  );
}

export function timeoutNotice(guildName: string, { timeoutMinutes }: Config) {
  return withWarningImage(
    embed(
      COLORS.danger,
      '⚠️ You have been timed out',
      `Your account posted in the spam trap channel of **${guildName}**, so it was timed out for ` +
        `${formatMinutes(timeoutMinutes)}.\n\n` +
        '**Your account may be compromised.** Change your password and turn on two-factor ' +
        'authentication, then use the button below to lift the timeout.',
    ),
  );
}

export function setupDone(channelId: string, { timeoutMinutes, cleanupMinutes }: Config) {
  return embed(
    COLORS.success,
    '🛡️ Protection enabled',
    `Trap channel: <#${channelId}>\n\nAnyone who posts there has the message deleted, is timed out ` +
      `for ${formatMinutes(timeoutMinutes)} and loses their messages from the last ` +
      `${formatMinutes(cleanupMinutes)}.`,
  ).addFields(ROLE_TIP);
}

export function alreadySetUp(channelId: string) {
  return embed(COLORS.info, '🛡️ Already set up', `Trap channel: <#${channelId}>`).addFields(ROLE_TIP);
}

export function welcome() {
  return embed(
    COLORS.info,
    '👋 Thanks for adding Spam Tracker',
    'Run `/setup` to create the trap channel. `/help` lists every command.',
  ).addFields(ROLE_TIP);
}

export function help({ cleanupMinutes, sourceUrl }: Config) {
  return embed(COLORS.info, '🛡️ Spam Tracker', 'Catches spam with a trap channel.').addFields(
    { name: '/setup', value: 'Create the trap channel (administrators).' },
    {
      name: '/remove user',
      value: `Delete a member's messages from the last ${formatMinutes(cleanupMinutes)} (moderators).`,
    },
    { name: '/help', value: 'Show this message.' },
    ROLE_TIP,
    { name: 'Source code', value: sourceUrl },
  );
}

export function removed(userId: string, count: number, { cleanupMinutes }: Config) {
  return embed(
    COLORS.success,
    '🧹 Messages removed',
    `Deleted **${count}** message${count === 1 ? '' : 's'} from <@${userId}> sent in the last ` +
      `${formatMinutes(cleanupMinutes)}.`,
  );
}

export function timeoutLifted(guildName: string) {
  return embed(COLORS.success, '✅ Timeout removed', `You can talk in **${guildName}** again.`);
}

export function failure(message: string) {
  return embed(COLORS.danger, 'Something went wrong', message);
}
