"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const prisma_1 = __importDefault(require("../../config/prisma"));
const AppError_1 = __importDefault(require("../../error/AppError"));
const isValidObjectId = (id) => /^[0-9a-fA-F]{24}$/.test(id);
// Create or find a one-to-one conversation
const getOrCreateChat = async (currentUserId, otherUserId) => {
    if (!isValidObjectId(otherUserId)) {
        throw new AppError_1.default(400, "Invalid user ID");
    }
    if (currentUserId === otherUserId) {
        throw new AppError_1.default(400, "You cannot chat with yourself");
    }
    const otherUser = await prisma_1.default.user.findFirst({
        where: {
            id: otherUserId,
            isDeleted: false,
            status: "ACTIVE",
        },
        select: { id: true },
    });
    if (!otherUser) {
        throw new AppError_1.default(404, "User not found");
    }
    const existingChat = await prisma_1.default.chat.findFirst({
        where: {
            AND: [
                {
                    participant: {
                        some: { userId: currentUserId },
                    },
                },
                {
                    participant: {
                        some: { userId: otherUserId },
                    },
                },
            ],
        },
        include: {
            participant: {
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
    if (existingChat) {
        if (existingChat.status === "Block") {
            throw new AppError_1.default(403, "This chat is blocked");
        }
        return existingChat;
    }
    const chat = await prisma_1.default.chat.create({
        data: {
            userId: currentUserId,
            status: "Active",
            participant: {
                create: [
                    { userId: currentUserId },
                    { userId: otherUserId },
                ],
            },
        },
        include: {
            participant: {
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
    return chat;
};
// Get logged-in user's conversations
const getMyChats = async (userId) => {
    return prisma_1.default.chat.findMany({
        where: {
            participant: {
                some: { userId },
            },
        },
        include: {
            participant: {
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
            messages: {
                take: 1,
                orderBy: {
                    createdAt: "desc",
                },
            },
        },
        orderBy: {
            updatedAt: "desc",
        },
    });
};
// Get messages of a conversation
const getMessages = async (chatId, userId) => {
    if (!isValidObjectId(chatId)) {
        throw new AppError_1.default(400, "Invalid chat ID");
    }
    const chat = await prisma_1.default.chat.findFirst({
        where: {
            id: chatId,
            participant: {
                some: { userId },
            },
        },
    });
    if (!chat) {
        throw new AppError_1.default(404, "Chat not found");
    }
    return prisma_1.default.message.findMany({
        where: { chatId },
        include: {
            sender: {
                select: {
                    id: true,
                    name: true,
                    profile: true,
                },
            },
            reciver: {
                select: {
                    id: true,
                    name: true,
                    profile: true,
                },
            },
        },
        orderBy: {
            createdAt: "asc",
        },
    });
};
// Send a message
const sendMessage = async (chatId, senderId, text, imgUrl) => {
    if (!isValidObjectId(chatId)) {
        throw new AppError_1.default(400, "Invalid chat ID");
    }
    if (!text?.trim() && !imgUrl) {
        throw new AppError_1.default(400, "Message text or image is required");
    }
    const chat = await prisma_1.default.chat.findFirst({
        where: {
            id: chatId,
            participant: {
                some: { userId: senderId },
            },
        },
        include: {
            participant: true,
        },
    });
    if (!chat) {
        throw new AppError_1.default(404, "Chat not found");
    }
    if (chat.status === "Block") {
        throw new AppError_1.default(403, "This chat is blocked");
    }
    const receiver = chat.participant.find((participant) => participant.userId !== senderId);
    if (!receiver) {
        throw new AppError_1.default(400, "Chat receiver not found");
    }
    const message = await prisma_1.default.message.create({
        data: {
            chatId,
            senderId,
            reciverId: receiver.userId,
            text: text?.trim() || null,
            imgUrl: imgUrl || null,
        },
        include: {
            sender: {
                select: {
                    id: true,
                    name: true,
                    profile: true,
                },
            },
            reciver: {
                select: {
                    id: true,
                    name: true,
                    profile: true,
                },
            },
        },
    });
    await prisma_1.default.chat.update({
        where: { id: chatId },
        data: { status: "Active" },
    });
    return message;
};
// Mark received messages as seen
const markMessagesAsSeen = async (chatId, userId) => {
    if (!isValidObjectId(chatId)) {
        throw new AppError_1.default(400, "Invalid chat ID");
    }
    const chat = await prisma_1.default.chat.findFirst({
        where: {
            id: chatId,
            participant: {
                some: { userId },
            },
        },
    });
    if (!chat) {
        throw new AppError_1.default(404, "Chat not found");
    }
    return prisma_1.default.message.updateMany({
        where: {
            chatId,
            reciverId: userId,
            isSeen: false,
        },
        data: {
            isSeen: true,
        },
    });
};
const chatService = {
    getOrCreateChat,
    getMyChats,
    getMessages,
    sendMessage,
    markMessagesAsSeen,
};
exports.default = chatService;
