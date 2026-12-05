"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const httpStatus = require("http-status").default;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const config_1 = require("../../config");
const AppError_1 = __importDefault(require("../../error/AppError"));
const prisma_1 = __importDefault(require("../../config/prisma"));
const moment_1 = __importDefault(require("moment/moment"));
const otpGenatator_1 = require("../../utils/otpGenatator");
const mailsender_1 = require("../../utils/mailsender");
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const resendOtp = async (payload) => {
    try {
        const user = await prisma_1.default.user.findFirst({
            where: {
                email: payload?.email,
            },
        });
        if (!user)
            throw new AppError_1.default(httpStatus.BAD_REQUEST, "you are not registered with this mail");
        const otp = (0, otpGenatator_1.generateOTP)();
        const expiresAt = (0, moment_1.default)().utc().add(3, "minute");
        const updateOtp = await prisma_1.default.verification.upsert({
            where: {
                userId: user.id,
            },
            update: {
                otp: Number(otp),
                expiredAt: expiresAt.toDate(),
                status: false,
            },
            create: {
                userId: user.id,
                otp: Number(otp),
                expiredAt: expiresAt.toDate(),
                status: false,
            },
        });
        if (!updateOtp)
            throw new AppError_1.default(httpStatus.BAD_REQUEST, "Failed to resend OTP. Please try again later");
        const otpPayload = {
            id: user.id,
            email: user.email,
        };
        const token = jsonwebtoken_1.default.sign(otpPayload, config_1.config.jwt_secret, {
            expiresIn: "3m",
        });
        const otpEmailPath = path_1.default.join(__dirname, "../../../../public/view/verification.html");
        await (0, mailsender_1.sendMail)(user?.email, "Your One Time OTP", fs_1.default
            .readFileSync(otpEmailPath, "utf8")
            .replace("{{email}}", user?.email)
            .replace("{{otp}}", otp)
            .replace("{{name}}", user?.name));
        return {
            token: token,
        };
    }
    catch (error) {
        throw new AppError_1.default(httpStatus.INTERNAL_SERVER_ERROR, error?.message);
    }
};
const verifyOtp = async (token, otp) => {
    if (!token) {
        throw new AppError_1.default(httpStatus.BAD_REQUEST, "Token is required");
    }
    let decodedData;
    try {
        decodedData = jsonwebtoken_1.default.verify(token, config_1.config.jwt_secret);
    }
    catch (error) {
        throw new AppError_1.default(httpStatus.UNAUTHORIZED, error?.name === "TokenExpiredError"
            ? "OTP verification token expired. Please request a new OTP."
            : "Invalid OTP verification token");
    }
    const user = await prisma_1.default.user.findUnique({
        where: {
            id: decodedData.id,
        },
        include: {
            verification: true,
        },
    });
    if (!user) {
        throw new AppError_1.default(httpStatus.BAD_REQUEST, "You are not registered with this email");
    }
    if (!user.verification) {
        throw new AppError_1.default(httpStatus.BAD_REQUEST, "Verification record not found");
    }
    if (user.verification.status) {
        throw new AppError_1.default(httpStatus.BAD_REQUEST, "Your account is already verified");
    }
    if (!user.verification.expiredAt ||
        (0, moment_1.default)().utc().isAfter((0, moment_1.default)(user.verification.expiredAt))) {
        throw new AppError_1.default(httpStatus.BAD_REQUEST, "OTP has expired. Please request a new OTP.");
    }
    if (user.verification.otp !== Number(otp)) {
        throw new AppError_1.default(httpStatus.BAD_REQUEST, "Invalid OTP. Please try again.");
    }
    const result = await prisma_1.default.user.update({
        where: {
            id: user.id,
        },
        data: {
            verification: {
                update: {
                    status: true,
                },
            },
        },
    });
    const jwtPayload = {
        id: result.id,
        email: result.email,
        role: result.role,
    };
    const accessToken = jsonwebtoken_1.default.sign(jwtPayload, config_1.config.jwt_secret, {
        expiresIn: "1h",
    });
    return {
        id: result.id,
        email: result.email,
        accessToken,
    };
};
const otpService = {
    resendOtp,
    verifyOtp,
};
exports.default = otpService;
