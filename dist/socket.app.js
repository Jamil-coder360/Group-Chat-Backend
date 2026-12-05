"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const socket_io_1 = require("socket.io");
const getUserDetail_1 = __importDefault(require("./app/helper/getUserDetail"));
const httpStatus = require("http-status").default;
let connectedUser = [];
const userIdToGetSocketId = new Map();
const socketIdToGetUserId = new Map();
const getSocketId = (userId) => {
    const socketId = userIdToGetSocketId.get(userId);
    return socketId;
};
const getUserId = (socketId) => {
    const UserId = socketIdToGetUserId.get(socketId);
    return UserId;
};
const initiatSocketServer = (server) => {
    const io = new socket_io_1.Server(server, {
        cors: {
            origin: "*",
        },
    });
    io.on("connection", (socket) => {
        const token = socket?.handshake?.auth?.token || socket?.handshake?.headers?.token;
        const user = (0, getUserDetail_1.default)(token);
        userIdToGetSocketId.set(user?.id, socket?.id);
        socketIdToGetUserId.set(socket?.id, user?.id);
        connectedUser.push(user?.id);
        socket.join(user?.id);
        socket.on("onlineUser", (data, callback) => {
            io.emit("onlineUser", connectedUser);
            if (callback) {
                callback({
                    success: true,
                    message: "",
                    data: connectedUser
                });
            }
        });
        console.log("a user connected");
        socket.on("join", async (data) => {
            io.emit("getData", {
                data: `My Name is : ${data?.name}`,
                email: "example@gail.com",
            });
            console.log(data);
        });
        socket.on("disconnect", () => {
            console.log("user disconnected");
            userIdToGetSocketId.delete(user?.id);
            socketIdToGetUserId.delete(socket?.id);
        });
    });
    return io;
};
exports.default = initiatSocketServer;
