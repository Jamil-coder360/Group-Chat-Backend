"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.notificationController = void 0;
const httpStatus = require("http-status").default;
const catchAsync_js_1 = __importDefault(require("../../utils/catchAsync.js"));
const notification_service_js_1 = __importDefault(require("./notification.service.js"));
const sendResponse_js_1 = __importDefault(require("../../utils/sendResponse.js"));
const getNotification = (0, catchAsync_js_1.default)(async (req, res) => {
    const result = await notification_service_js_1.default.getNotification(req?.user?.userId);
    (0, sendResponse_js_1.default)(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: 'get notification successfully',
        data: result,
    });
});
const readNotification = (0, catchAsync_js_1.default)(async (req, res) => {
    const result = await notification_service_js_1.default.readNotification(req?.user?.userId);
    (0, sendResponse_js_1.default)(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: 'Read notification successfully',
        data: result,
    });
});
const deleteNotification = (0, catchAsync_js_1.default)(async (req, res) => {
    const result = await notification_service_js_1.default.deleteNotification(req?.user?.userId);
    (0, sendResponse_js_1.default)(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: 'Delete Notification successfully',
        data: result,
    });
});
exports.notificationController = {
    getNotification,
    readNotification,
    deleteNotification,
};
