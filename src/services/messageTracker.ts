export interface TrackedMessage {
  guildId: string;
  channelId: string;
  messageId: string;
  authorId: string;
  createdTimestamp: number;
}

const PRUNE_INTERVAL_MS = 60_000;

/**
 * Remembers where recent messages were posted (never their content) so they can
 * be deleted later. Held in memory: a restart forgets everything.
 */
export class MessageTracker {
  private readonly guilds = new Map<string, TrackedMessage[]>();
  private timer?: NodeJS.Timeout;

  constructor(private readonly retentionMs: number) {}

  track(message: TrackedMessage): void {
    const messages = this.guilds.get(message.guildId);
    if (messages) messages.push(message);
    else this.guilds.set(message.guildId, [message]);
  }

  recentBy(guildId: string, authorId: string): TrackedMessage[] {
    const cutoff = Date.now() - this.retentionMs;
    return (this.guilds.get(guildId) ?? []).filter(
      (message) => message.authorId === authorId && message.createdTimestamp >= cutoff,
    );
  }

  forget(guildId: string, messageIds: Set<string>): void {
    const messages = this.guilds.get(guildId);
    if (messages) {
      this.guilds.set(guildId, messages.filter((message) => !messageIds.has(message.messageId)));
    }
  }

  prune(): void {
    const cutoff = Date.now() - this.retentionMs;
    for (const [guildId, messages] of this.guilds) {
      const kept = messages.filter((message) => message.createdTimestamp >= cutoff);
      if (kept.length > 0) this.guilds.set(guildId, kept);
      else this.guilds.delete(guildId);
    }
  }

  start(): void {
    this.timer ??= setInterval(() => this.prune(), PRUNE_INTERVAL_MS);
  }

  stop(): void {
    clearInterval(this.timer);
    this.timer = undefined;
  }
}
