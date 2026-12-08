import { PrismaClient } from '@prisma/client';

export const prisma = new PrismaClient();

export const guildStore = {
  async trapChannelId(guildId: string): Promise<string | null> {
    const row = await prisma.guildConfig.findUnique({ where: { guildId } });
    return row?.protectedChannelId ?? null;
  },

  async setTrapChannel(guildId: string, protectedChannelId: string): Promise<void> {
    await prisma.guildConfig.upsert({
      where: { guildId },
      update: { protectedChannelId },
      create: { guildId, protectedChannelId },
    });
  },

  async remove(guildId: string): Promise<void> {
    await prisma.guildConfig.deleteMany({ where: { guildId } });
  },

  count(): Promise<number> {
    return prisma.guildConfig.count();
  },
};
