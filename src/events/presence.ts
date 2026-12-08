import { ActivityType, Client } from 'discord.js';

export function updatePresence(client: Client<true>): void {
  const count = client.guilds.cache.size;
  client.user.setActivity(`${count} server${count === 1 ? '' : 's'} | /help`, { type: ActivityType.Watching });
}
