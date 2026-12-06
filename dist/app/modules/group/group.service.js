"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const crypto_1 = require("crypto");
const prisma_1 = __importDefault(require("../../config/prisma"));
const AppError_1 = __importDefault(require("../../error/AppError"));
const socket_app_1 = require("../../../socket.app");
const httpStatus = require("http-status").default;
const generateInviteCode = () => (0, crypto_1.randomBytes)(6).toString("hex");
const isMember = async (groupId, userId) => {
    const member = await prisma_1.default.groupMember.findUnique({
        where: {
            groupId_userId: { groupId, userId },
        },
    });
    if (!member) {
        throw new AppError_1.default(httpStatus.FORBIDDEN, "You are not a group member");
    }
    return member;
};
const isAdmin = async (groupId, userId) => {
    const member = await isMember(groupId, userId);
    if (member.role !== "ADMIN") {
        throw new AppError_1.default(httpStatus.FORBIDDEN, "Only admin can perform this action");
    }
    return member;
};
// CREATE GROUP
const createGroup = async (userId, name) => {
    if (!name?.trim()) {
        throw new AppError_1.default(httpStatus.BAD_REQUEST, "Group name is required");
    }
    const group = await prisma_1.default.group.create({
        data: {
            name: name.trim(),
            inviteCode: generateInviteCode(),
            createdBy: userId,
            members: {
                create: {
                    userId,
                    role: "ADMIN",
                },
            },
        },
        include: {
            members: {
                include: {
                    user: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                            profile: true,
                        },
                    },
                },
            },
        },
    });
    return group;
};
// GET MY GROUPS
const getMyGroups = async (userId) => {
    const memberships = await prisma_1.default.groupMember.findMany({
        where: { userId },
        include: {
            group: {
                include: {
                    _count: {
                        select: {
                            members: true,
                            messages: true,
                        },
                    },
                },
            },
        },
        orderBy: {
            joinedAt: "desc",
        },
    });
    return memberships.map((item) => ({
        ...item.group,
        myRole: item.role,
    }));
};
// GROUP DETAILS
const getGroupDetails = async (groupId, userId) => {
    await isMember(groupId, userId);
    return prisma_1.default.group.findUnique({
        where: { id: groupId },
        include: {
            creator: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                    profile: true,
                },
            },
            members: {
                include: {
                    user: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                            profile: true,
                        },
                    },
                },
            },
            _count: {
                select: {
                    messages: true,
                    members: true,
                },
            },
        },
    });
};
// JOIN GROUP
const joinGroup = async (userId, inviteCode) => {
    const group = await prisma_1.default.group.findUnique({
        where: { inviteCode },
    });
    if (!group) {
        throw new AppError_1.default(httpStatus.NOT_FOUND, "Invalid invite code");
    }
    const existing = await prisma_1.default.groupMember.findUnique({
        where: {
            groupId_userId: {
                groupId: group.id,
                userId,
            },
        },
    });
    if (existing) {
        throw new AppError_1.default(httpStatus.BAD_REQUEST, "Already a group member");
    }
    await prisma_1.default.groupMember.create({
        data: {
            groupId: group.id,
            userId,
            role: "MEMBER",
        },
    });
    const systemMessage = await prisma_1.default.message.create({
        data: {
            groupId: group.id,
            senderId: userId,
            text: "joined the group",
            type: "SYSTEM",
        },
        include: {
            sender: {
                select: { id: true, name: true, profile: true },
            },
        },
    });
    (0, socket_app_1.getIO)().to(`group:${group.id}`).emit("message:new", systemMessage);
    return group;
};
// RENAME GROUP
const renameGroup = async (groupId, userId, name) => {
    await isAdmin(groupId, userId);
    if (!name?.trim()) {
        throw new AppError_1.default(httpStatus.BAD_REQUEST, "Group name is required");
    }
    return prisma_1.default.group.update({
        where: { id: groupId },
        data: { name: name.trim() },
    });
};
// DELETE GROUP
const deleteGroup = async (groupId, userId) => {
    await isAdmin(groupId, userId);
    (0, socket_app_1.getIO)().to(`group:${groupId}`).emit("group:deleted", { groupId });
    await prisma_1.default.group.delete({
        where: { id: groupId },
    });
    return { groupId };
};
// LEAVE GROUP
const leaveGroup = async (groupId, userId) => {
    const member = await isMember(groupId, userId);
    const totalMembers = await prisma_1.default.groupMember.count({
        where: { groupId },
    });
    if (member.role === "ADMIN" && totalMembers > 1) {
        throw new AppError_1.default(httpStatus.BAD_REQUEST, "Transfer admin role before leaving");
    }
    await prisma_1.default.groupMember.delete({
        where: {
            groupId_userId: { groupId, userId },
        },
    });
    const systemMessage = await prisma_1.default.message.create({
        data: {
            groupId,
            senderId: userId,
            text: "left the group",
            type: "SYSTEM",
        },
    });
    const io = (0, socket_app_1.getIO)();
    io.to(`group:${groupId}`).emit("message:new", systemMessage);
    return { groupId, userId };
};
// TRANSFER ADMIN
const transferAdmin = async (groupId, userId, newAdminId) => {
    await isAdmin(groupId, userId);
    if (userId === newAdminId) {
        throw new AppError_1.default(httpStatus.BAD_REQUEST, "You are already the admin");
    }
    const newAdmin = await isMember(groupId, newAdminId);
    if (!newAdmin) {
        throw new AppError_1.default(httpStatus.NOT_FOUND, "Member not found");
    }
    await prisma_1.default.groupMember.update({
        where: {
            groupId_userId: { groupId, userId },
        },
        data: { role: "MEMBER" },
    });
    await prisma_1.default.groupMember.update({
        where: {
            groupId_userId: { groupId, userId: newAdminId },
        },
        data: { role: "ADMIN" },
    });
    await prisma_1.default.group.update({
        where: { id: groupId },
        data: { createdBy: newAdminId },
    });
    return { groupId, adminId: newAdminId };
};
// REMOVE MEMBER
const removeMember = async (groupId, adminId, memberId) => {
    await isAdmin(groupId, adminId);
    if (adminId === memberId) {
        throw new AppError_1.default(httpStatus.BAD_REQUEST, "Admin cannot remove himself");
    }
    await isMember(groupId, memberId);
    await prisma_1.default.groupMember.delete({
        where: {
            groupId_userId: {
                groupId,
                userId: memberId,
            },
        },
    });
    const io = (0, socket_app_1.getIO)();
    // Removed user's all sockets leave the room
    const sockets = await io.in(memberId).fetchSockets();
    for (const socket of sockets) {
        await socket.leave(`group:${groupId}`);
    }
    io.to(`group:${groupId}`).emit("member:removed", {
        groupId,
        userId: memberId,
    });
    io.to(memberId).emit("member:removed", {
        groupId,
        userId: memberId,
    });
    return { groupId, userId: memberId };
};
// MESSAGE HISTORY
const getMessages = async (groupId, userId, cursor, limit = 20) => {
    await isMember(groupId, userId);
    const take = Math.min(Math.max(Number(limit) || 20, 1), 100);
    const messages = await prisma_1.default.message.findMany({
        where: { groupId },
        take: take + 1,
        ...(cursor ? {
            cursor: { id: cursor },
            skip: 1,
        } : {}),
        orderBy: [
            { createdAt: "desc" },
            { id: "desc" },
        ],
        include: {
            sender: {
                select: {
                    id: true,
                    name: true,
                    profile: true,
                },
            },
        },
    });
    const hasMore = messages.length > take;
    const result = hasMore ? messages.slice(0, take) : messages;
    return {
        messages: result.reverse(),
        nextCursor: hasMore ? result[0]?.id : null,
        hasMore,
    };
};
const groupService = {
    createGroup,
    getMyGroups,
    getGroupDetails,
    joinGroup,
    renameGroup,
    deleteGroup,
    leaveGroup,
    transferAdmin,
    removeMember,
    getMessages,
};
exports.default = groupService;
