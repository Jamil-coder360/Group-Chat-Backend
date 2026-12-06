import { JwtPayload } from "jsonwebtoken";

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload & {
        id: string;
        email: string;
        role: string;
         [key: string]: any;

      }
    }
  }
}

export {};


// const leaveGroup = async (groupId: string, userId: string) => {
//   const member = await isMember(groupId, userId);

//   const totalMembers = await prisma.groupMember.count({
//     where: { groupId },
//   });

//   if (member.role === "ADMIN" && totalMembers > 1) {
//     throw new AppError(
//       httpStatus.BAD_REQUEST,
//       "Transfer admin role before leaving"
//     );
//   }

//   await prisma.groupMember.delete({
//     where: {
//       groupId_userId: { groupId, userId },
//     },
//   });

//   const systemMessage = await prisma.message.create({
//     data: {
//       groupId,
//       senderId: userId,
//       text: "left the group",
//       type: "SYSTEM",
//     },
//   });

//   const io = getIO();
//   io.to(`group:${groupId}`).emit("message:new", systemMessage);

//   return { groupId, userId };
// };