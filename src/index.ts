import { Client, Events, GatewayIntentBits } from 'discord.js';
import { createCommands } from './commands';
import { loadConfig } from './config';
import { startDashboard } from './dashboard/server';
import { onGuildJoin, onGuildLeave } from './events/guild';
import { onInteraction } from './events/interaction';
import { onMessage } from './events/message';
import { updatePresence } from './events/presence';
import { guildStore, prisma } from './services/guildStore';
import { MessageTracker } from './services/messageTracker';
import { Trap } from './services/trap';
import { logger } from './utils/logger';

async function main(): Promise<void> {
  const config = loadConfig();
  // No privileged intents: the bot never reads message content or member lists.
  const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages] });
  const tracker = new MessageTracker(config.cleanupMinutes * 60_000);

  client.once(Events.ClientReady, (ready) => {
    logger.info(`Online as ${ready.user.tag} in ${ready.guilds.cache.size} guilds`);
    updatePresence(ready);
  });
  client.on(Events.GuildCreate, (guild) => {
    updatePresence(guild.client);
    void onGuildJoin(guild);
  });
  client.on(Events.GuildDelete, (guild) => {
    updatePresence(guild.client);
    void onGuildLeave(guild);
  });
  client.on(Events.MessageCreate, onMessage(tracker, new Trap(tracker, config)));
  client.on(Events.InteractionCreate, onInteraction(createCommands(tracker, config)));

  await prisma.$connect();
  await client.login(config.discordToken);
  tracker.start();

  const dashboard =
    config.dashboardPort === undefined
      ? undefined
      : startDashboard(config.dashboardPort, async () => ({
          online: client.isReady(),
          botName: client.user?.username ?? 'Spam Tracker',
          servers: client.guilds.cache.size,
          protectedServers: await guildStore.count(),
          uptimeSeconds: process.uptime(),
          memoryMb: Math.round(process.memoryUsage().rss / 1024 / 1024),
        }));

  const shutdown = async () => {
    logger.info('Shutting down');
    tracker.stop();
    dashboard?.close();
    await client.destroy();
    await prisma.$disconnect();
    process.exit(0);
  };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
}

main().catch((error) => {
  logger.error('Failed to start', error);
  process.exit(1);
});
