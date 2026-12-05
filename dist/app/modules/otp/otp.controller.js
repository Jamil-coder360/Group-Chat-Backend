"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.otpControllers = void 0;
const httpStatus = require("http-status").default;
const catchAsync_js_1 = __importDefault(require("../../utils/catchAsync.js"));
const sendResponse_js_1 = __importDefault(require("../../utils/sendResponse.js"));
const otp_service_js_1 = __importDefault(require("./otp.service.js"));
const resendOtp = (0, catchAsync_js_1.default)(async (req, res) => {
    const result = await otp_service_js_1.default.resendOtp({
        email: req.body.email,
    });
    (0, sendResponse_js_1.default)(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "OTP sent successfully",
        data: result,
    });
});
const verifyOtp = (0, catchAsync_js_1.default)(async (req, res) => {
    const { token, otp } = req.body;
    const result = await otp_service_js_1.default.verifyOtp(token, Number(otp));
    (0, sendResponse_js_1.default)(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "OTP verified successfully",
        data: result,
    });
});
exports.otpControllers = {
    resendOtp,
    verifyOtp,
};
