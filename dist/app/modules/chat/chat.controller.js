"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const chat_service_1 = __importDefault(require("./chat.service"));
const catchAsync_1 = __importDefault(require("../../utils/catchAsync"));
const sendResponse_1 = __importDefault(require("../../utils/sendResponse"));
const httpStatus = require("http-status").default;
const getOrCreateChat = (0, catchAsync_1.default)(async (req, res) => {
    const result = await chat_service_1.default.getOrCreateChat(req.user.id, req.params.userId);
    (0, sendResponse_1.default)(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Chat fetched successfully",
        data: result,
    });
});
const getMyChats = (0, catchAsync_1.default)(async (req, res) => {
    const result = await chat_service_1.default.getMyChats(req.user.id);
    (0, sendResponse_1.default)(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Chats fetched successfully",
        data: result,
    });
});
const getMessages = (0, catchAsync_1.default)(async (req, res) => {
    const result = await chat_service_1.default.getMessages(req.params.chatId, req.user.id);
    (0, sendResponse_1.default)(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Messages fetched successfully",
        data: result,
    });
});
const sendMessage = (0, catchAsync_1.default)(async (req, res) => {
    const { text, imgUrl } = req.body;
    const result = await chat_service_1.default.sendMessage(req.params.chatId, req.user.id, text, imgUrl);
    (0, sendResponse_1.default)(res, {
        statusCode: httpStatus.CREATED,
        success: true,
        message: "Message sent successfully",
        data: result,
    });
});
// const sendMessage = catchAsync(
//   async (req: Request, res: Response) => {
//     const { text, imgUrl } = req.body;
//     const chatId = req.params.chatId as string;
//     const senderId = req.user!.id as string;
//     // Save message in database
//     const result = await chatService.sendMessage(
//       chatId,
//       senderId,
//       text,
//       imgUrl
//     );
//     // Emit real-time message to receiver
//     const io = getIO();
//     io.to(result.reciverId).emit("newMessage", result);
//     sendResponse(res, {
//       statusCode: httpStatus.CREATED,
//       success: true,
//       message: "Message sent successfully",
//       data: result,
//     });
//   }
// );
const markMessagesAsSeen = (0, catchAsync_1.default)(async (req, res) => {
    const result = await chat_service_1.default.markMessagesAsSeen(req.params.chatId, req.user.id);
    (0, sendResponse_1.default)(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Messages marked as seen",
        data: result,
    });
});
const chatController = {
    getOrCreateChat,
    getMyChats,
    getMessages,
    sendMessage,
    markMessagesAsSeen,
};
exports.default = chatController;
