"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const httpStatus = require("http-status").default;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const auth_utils_1 = require("./auth.utils");
const bcrypt_1 = __importDefault(require("bcrypt"));
const moment_1 = __importDefault(require("moment"));
const path_1 = __importDefault(require("path"));
const mailsender_1 = require("../../utils/mailsender");
const fs_1 = __importDefault(require("fs"));
const prisma_1 = __importDefault(require("../../config/prisma"));
const otpGenatator_1 = require("../../utils/otpGenatator");
const config_1 = require("../../config");
const AppError_1 = __importDefault(require("../../error/AppError"));
const login = async (payload) => {
    const user = await prisma_1.default.user.findFirst({
        where: {
            email: payload.email,
        },
        include: {
            verification: {
                select: {
                    status: true,
                },
            },
        },
    });
    if (!user) {
        throw new AppError_1.default(httpStatus.BAD_REQUEST, "User not found with this email");
    }
    // if (!user.verification?.status) {
    //   throw new AppError(
    //     httpStatus.UNAUTHORIZED,
    //     "Your account is not verified"
    //   );
    // }
    if (user.isDeleted) {
        throw new AppError_1.default(httpStatus.BAD_REQUEST, "Your account is deleted or blocked");
    }
    if (user.status === "INACTIVE") {
        throw new AppError_1.default(httpStatus.BAD_REQUEST, "Your account is inactive");
    }
    if (!user.password) {
        throw new AppError_1.default(httpStatus.BAD_REQUEST, "Password is not set for this account");
    }
    const isPasswordMatched = await bcrypt_1.default.compare(payload.password, user.password);
    if (!isPasswordMatched) {
        throw new AppError_1.default(httpStatus.UNAUTHORIZED, "Invalid email or password");
    }
    const jwtPayload = {
        id: user.id,
        email: user.email,
        password: user.password,
        role: user.role,
    };
    const options = {
        expiresIn: (config_1.config.jwt_access_expires_in || "3d"),
    };
    const refreshTokenOptions = {
        expiresIn: (config_1.config.jwt_refresh_expires_in || "7d"),
    };
    const accessToken = jsonwebtoken_1.default.sign(jwtPayload, config_1.config.jwt_secret, options);
    const refreshToken = jsonwebtoken_1.default.sign(jwtPayload, config_1.config.jwt_secret, refreshTokenOptions);
    return {
        accessToken,
        refreshToken,
    };
};
const changePassword = async (id, payload) => {
    const user = await prisma_1.default.user.findUnique({
        where: { id },
    });
    if (!user)
        throw new AppError_1.default(httpStatus.BAD_REQUEST, "User not found");
    if (user.isDeleted)
        throw new AppError_1.default(httpStatus.BAD_REQUEST, "This user account is deleted");
    if (user.status === "INACTIVE")
        throw new AppError_1.default(httpStatus.BAD_REQUEST, "This user account is inactive");
    if (!(0, auth_utils_1.isPasswordValid)(payload.oldPassword, user.password)) {
        throw new AppError_1.default(httpStatus.BAD_REQUEST, "Old password is incorrect");
    }
    if (payload.newPassword !== payload.confirmPassword) {
        throw new AppError_1.default(httpStatus.BAD_REQUEST, "New and confirm password do not match");
    }
    if (payload.oldPassword === payload.newPassword) {
        throw new AppError_1.default(httpStatus.BAD_REQUEST, "Old and new password cannot be same");
    }
    const passwordHashed = await bcrypt_1.default.hash(payload.newPassword, Number(config_1.config.salt_rounds));
    const updateUser = await prisma_1.default.user.update({
        where: { id },
        data: {
            password: passwordHashed,
            needToPasswordChange: false,
        },
        select: {
            id: true,
            name: true,
            email: true,
        },
    });
    return updateUser;
};
const forgatePassword = async (payload) => {
    const user = await prisma_1.default.user.findFirst({
        where: {
            email: payload.email,
        },
    });
    if (!user)
        throw new AppError_1.default(httpStatus.BAD_REQUEST, "user not found");
    if (user.isDeleted)
        throw new AppError_1.default(httpStatus.BAD_REQUEST, "user is deleted or block  ");
    if (user.status === "INACTIVE")
        throw new AppError_1.default(httpStatus.BAD_REQUEST, "this user is inactive");
    const jwtPayload = {
        id: user?.id,
        email: user?.email,
        role: user?.role,
    };
    const otpToken = jsonwebtoken_1.default.sign(jwtPayload, config_1.config.jwt_secret, {
        expiresIn: "3m",
    });
    const otp = (0, otpGenatator_1.generateOTP)();
    const expirationTime = (0, moment_1.default)().utc().add(3, "m");
    const updatedUser = await prisma_1.default.user.update({
        where: {
            id: user.id,
        },
        data: {
            needToPasswordChange: true,
            verification: {
                update: {
                    data: {
                        otp: Number(otp),
                        expiredAt: expirationTime.toDate(),
                    },
                },
            },
        },
        include: {
            verification: true,
        },
    });
    const otpEmailPath = path_1.default.join(__dirname, "../../../../public/view/forgetPass.html");
    await (0, mailsender_1.sendMail)(user?.email, "Reset Your Password", fs_1.default
        .readFileSync(otpEmailPath, "utf8")
        .replace("{{user_name}}", user.name)
        .replace("{{otp_code}}", otp));
    return {
        otpToken,
        user: {
            name: updatedUser.name,
            email: updatedUser.email,
            id: updatedUser.id,
        },
    };
};
const authService = {
    login,
    changePassword,
    forgatePassword
};
exports.default = authService;
