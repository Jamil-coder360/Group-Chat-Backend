"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.chatRouter = void 0;
const express_1 = require("express");
const auth_1 = __importDefault(require("../../midleware/auth"));
const chat_controller_1 = __importDefault(require("./chat.controller"));
const router = (0, express_1.Router)();
router.get("/", (0, auth_1.default)(), chat_controller_1.default.getMyChats);
router.post("/:userId", (0, auth_1.default)(), chat_controller_1.default.getOrCreateChat);
router.get("/:chatId/messages", (0, auth_1.default)(), chat_controller_1.default.getMessages);
router.post("/:chatId/messages", (0, auth_1.default)(), chat_controller_1.default.sendMessage);
router.patch("/:chatId/read", (0, auth_1.default)(), chat_controller_1.default.markMessagesAsSeen);
exports.chatRouter = router;
