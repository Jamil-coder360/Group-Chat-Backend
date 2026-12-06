"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getIO = void 0;
const socket_io_1 = require("socket.io");
const getUserDetail_1 = __importDefault(require("./app/helper/getUserDetail"));
const prisma_1 = __importDefault(require("./app/config/prisma"));
// import prisma from "./config/prisma";
let io;
const userSockets = new Map();
const getIO = () => {
    if (!io) {
        throw new Error("Socket server is not initialized");
    }
    return io;
};
exports.getIO = getIO;
const initiateSocketServer = (server) => {
    io = new socket_io_1.Server(server, {
        cors: {
            origin: "*", // Production-এ frontend domain বসাবে
            methods: ["GET", "POST"],
        },
    });
    io.on("connection", async (socket) => {
        try {
            const token = socket.handshake.auth?.token ||
                socket.handshake.headers?.token;
            if (!token) {
                socket.disconnect();
                return;
            }
            const user = await (0, getUserDetail_1.default)(token);
            if (!user?.id) {
                socket.disconnect();
                return;
            }
            const userId = String(user.id);
            // User room
            socket.join(userId);
            // Multiple devices support
            if (!userSockets.has(userId)) {
                userSockets.set(userId, new Set());
            }
            userSockets.get(userId).add(socket.id);
            const getOnlineUsers = () => Array.from(userSockets.keys());
            io.emit("onlineUser", getOnlineUsers());
            console.log("Socket connected:", userId);
            // Typing indicator
            socket.on("typing", async ({ chatId, isTyping }) => {
                try {
                    if (!chatId)
                        return;
                    const chat = await prisma_1.default.chat.findFirst({
                        where: {
                            id: chatId,
                            participant: {
                                some: { userId },
                            },
                        },
                        include: {
                            participant: true,
                        },
                    });
                    if (!chat)
                        return;
                    const receiver = chat.participant.find((p) => p.userId !== userId);
                    if (!receiver)
                        return;
                    // Send typing status to receiver
                    io.to(receiver.userId).emit("typing", {
                        chatId,
                        senderId: userId,
                        isTyping: Boolean(isTyping),
                    });
                }
                catch (error) {
                    console.error("Typing error:", error);
                }
            });
            // =========================================
            // GROUP JOIN
            // =========================================
            socket.on("group:join", async (groupId, callback) => {
                try {
                    if (!groupId) {
                        return callback?.({
                            success: false,
                            message: "Group ID is required",
                        });
                    }
                    const membership = await prisma_1.default.groupMember.findUnique({
                        where: {
                            groupId_userId: {
                                groupId,
                                userId,
                            },
                        },
                    });
                    if (!membership) {
                        return callback?.({
                            success: false,
                            message: "You are not a group member",
                        });
                    }
                    await socket.join(`group:${groupId}`);
                    callback?.({
                        success: true,
                        message: "Joined group successfully",
                    });
                    console.log(`${userId} joined group ${groupId}`);
                }
                catch (error) {
                    console.error("Group join error:", error);
                    callback?.({
                        success: false,
                        message: "Failed to join group",
                    });
                }
            });
            // =========================================
            // GROUP LEAVE
            // Membership remains in database
            // =========================================
            socket.on("group:leave", async (groupId, callback) => {
                try {
                    if (!groupId) {
                        return callback?.({
                            success: false,
                            message: "Group ID is required",
                        });
                    }
                    await socket.leave(`group:${groupId}`);
                    callback?.({
                        success: true,
                        message: "Left group room successfully",
                    });
                    console.log(`${userId} left group room ${groupId}`);
                }
                catch (error) {
                    console.error("Group leave error:", error);
                    callback?.({
                        success: false,
                        message: "Failed to leave group",
                    });
                }
            });
            // GROUP MESSAGE SEND
            // =========================================
            socket.on("message:send", async (data, callback) => {
                try {
                    const groupId = data?.groupId;
                    const content = data?.content?.trim();
                    if (!groupId || !content) {
                        return callback?.({
                            success: false,
                            message: "Group ID and content are required",
                        });
                    }
                    if (content.length > 5000) {
                        return callback?.({
                            success: false,
                            message: "Message cannot exceed 5000 characters",
                        });
                    }
                    // Verify membership
                    const membership = await prisma_1.default.groupMember.findUnique({
                        where: {
                            groupId_userId: {
                                groupId,
                                userId,
                            },
                        },
                    });
                    if (!membership) {
                        return callback?.({
                            success: false,
                            message: "You are not a group member",
                        });
                    }
                    // Save message first
                    const message = await prisma_1.default.message.create({
                        data: {
                            groupId,
                            senderId: userId,
                            text: content,
                            type: "TEXT",
                        },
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
                    // Broadcast saved message
                    io.to(`group:${groupId}`).emit("message:new", {
                        ...message,
                        content: message.text,
                    });
                    callback?.({
                        success: true,
                        message: "Message sent successfully",
                        data: message,
                    });
                }
                catch (error) {
                    console.error("Group message error:", error);
                    callback?.({
                        success: false,
                        message: "Message sending failed",
                    });
                }
            });
            // =========================================
            // GROUP TYPING START
            // =========================================
            socket.on("typing:start", async (groupId) => {
                try {
                    if (!groupId)
                        return;
                    const membership = await prisma_1.default.groupMember.findUnique({
                        where: {
                            groupId_userId: {
                                groupId,
                                userId,
                            },
                        },
                    });
                    if (!membership)
                        return;
                    socket.to(`group:${groupId}`).emit("typing:update", {
                        groupId,
                        userId,
                        isTyping: true,
                    });
                }
                catch (error) {
                    console.error("Group typing start error:", error);
                }
            });
            // =========================================
            // GROUP TYPING STOP
            // =========================================
            socket.on("typing:stop", async (groupId) => {
                try {
                    if (!groupId)
                        return;
                    const membership = await prisma_1.default.groupMember.findUnique({
                        where: {
                            groupId_userId: {
                                groupId,
                                userId,
                            },
                        },
                    });
                    if (!membership)
                        return;
                    socket.to(`group:${groupId}`).emit("typing:update", {
                        groupId,
                        userId,
                        isTyping: false,
                    });
                }
                catch (error) {
                    console.error("Group typing stop error:", error);
                }
            });
            socket.on("disconnect", () => {
                const sockets = userSockets.get(userId);
                sockets?.delete(socket.id);
                if (sockets?.size === 0) {
                    userSockets.delete(userId);
                }
                io.emit("onlineUser", getOnlineUsers());
                console.log("Socket disconnected:", userId);
            });
        }
        catch (error) {
            console.error("Socket authentication error:", error);
            socket.disconnect();
        }
    });
    return io;
};
exports.default = initiateSocketServer;
