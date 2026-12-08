import type { Config } from '../config';
import type { MessageTracker } from '../services/messageTracker';
import { helpCommand } from './help';
import { removeCommand } from './remove';
import { setupCommand } from './setup';
import type { Command } from './types';

export function createCommands(tracker: MessageTracker, config: Config): Command[] {
  return [setupCommand(config), removeCommand(tracker, config), helpCommand(config)];
}
