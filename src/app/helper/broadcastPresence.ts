import type { Server } from "socket.io";
import prisma from "../config/prisma";

const broadcastPresence = async (
  io: Server,
  userId: string,
  isOnline: boolean
) => {
  try {
    const memberships = await prisma.groupMember.findMany({
      where: { userId },
      select: { groupId: true },
    });

    const payload = {
      userId,
      isOnline,
      lastSeen: isOnline ? null : new Date(),
    };

    memberships.forEach(({ groupId }) => {
      io.to(`group:${groupId}`).emit(
        "presence:update",
        payload
      );
    });
  } catch (error) {
    console.error("Presence error:", error);
  }
};

export default broadcastPresence;