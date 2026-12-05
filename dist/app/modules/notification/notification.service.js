"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const httpStatus = require("http-status").default;
const prisma_1 = __importDefault(require("../../config/prisma"));
const AppError_1 = __importDefault(require("../../error/AppError"));
const getNotification = async (userId) => {
    const notification = await prisma_1.default.notification.findMany({
        where: { reciverId: userId },
        include: {
            user: {
                select: {
                    id: true,
                    name: true,
                    profile: true,
                    phoneNumber: true,
                },
            },
        },
    });
    return notification;
};
const deleteNotification = async (userId) => {
    const notification = await prisma_1.default.notification.deleteMany({
        where: { reciverId: userId },
    });
    if (!notification)
        throw new AppError_1.default(httpStatus.BAD_REQUEST, 'Notification delete successfully.');
    return notification;
};
const readNotification = async (userId) => {
    const notification = await prisma_1.default.notification.updateMany({
        where: { reciverId: userId },
        data: { isRead: true },
    });
    if (!notification)
        throw new AppError_1.default(httpStatus.BAD_REQUEST, 'Notification Read successfully.');
    return notification;
};
const notificationService = {
    getNotification,
    deleteNotification,
    readNotification
};
exports.default = notificationService;
