import { REST, Routes } from 'discord.js';
import { createCommands } from './commands';
import { loadConfig } from './config';
import { MessageTracker } from './services/messageTracker';
import { logger } from './utils/logger';

async function main(): Promise<void> {
  const config = loadConfig();
  const commands = createCommands(new MessageTracker(0), config).map((command) => command.data.toJSON());

  const rest = new REST().setToken(config.discordToken);
  await rest.put(Routes.applicationCommands(config.clientId), { body: commands });
  logger.info(`Registered ${commands.length} slash commands`);
}

main().catch((error) => {
  logger.error('Failed to register commands', error);
  process.exit(1);
});
