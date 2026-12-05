"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const httpStatus = require("http-status").default;
const catchAsync_1 = __importDefault(require("../../utils/catchAsync"));
const sendResponse_1 = __importDefault(require("../../utils/sendResponse"));
const auth_service_1 = __importDefault(require("./auth.service"));
const login = (0, catchAsync_1.default)(async (req, res) => {
    const result = await auth_service_1.default.login(req.body);
    (0, sendResponse_1.default)(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: "User logged in successfully",
        data: result,
    });
});
const changePassword = (0, catchAsync_1.default)(async (req, res) => {
    const result = await auth_service_1.default.changePassword(req.user.id, req.body);
    (0, sendResponse_1.default)(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Password changed successfully",
        data: result,
    });
});
const forgatePassword = (0, catchAsync_1.default)(async (req, res) => {
    const result = await auth_service_1.default.forgatePassword(req.body);
    (0, sendResponse_1.default)(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: "OTP sent to your email successfully",
        data: result,
    });
});
const authController = {
    login,
    changePassword,
    forgatePassword
};
exports.default = authController;
