"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const httpStatus = require("http-status").default;
const bcrypt_1 = __importDefault(require("bcrypt"));
const AppError_1 = __importDefault(require("../../error/AppError"));
const prisma_1 = __importDefault(require("../../config/prisma"));
const config_1 = require("../../config");
const otp_service_js_1 = __importDefault(require("../otp/otp.service.js"));
const createUser = async (payload) => {
    try {
        if (!payload.password) {
            throw new AppError_1.default(httpStatus.BAD_REQUEST, "Password is required");
        }
        // 1. Hash password
        const hashedPassword = await bcrypt_1.default.hash(payload.password, Number(config_1.config.salt_rounds));
        // 2. Create user
        const user = await prisma_1.default.user.create({
            data: {
                ...payload,
                password: hashedPassword,
            },
            select: {
                id: true,
                name: true,
                email: true,
            },
        });
        // 3. Generate OTP and send email
        const otpResult = await otp_service_js_1.default.resendOtp({
            email: user.email,
        });
        // 4. Return verification token
        return {
            email: user.email,
            token: otpResult.token,
        };
    }
    catch (error) {
        console.error("CREATE USER ERROR:", error);
        if (error instanceof AppError_1.default) {
            throw error;
        }
        throw new AppError_1.default(httpStatus.INTERNAL_SERVER_ERROR, error instanceof Error ? error.message : "Failed to create user");
    }
};
// const createUser = async (payload: Prisma.UserCreateInput) => {
//   try {
//     if (!payload.password) {
//       throw new AppError(httpStatus.BAD_REQUEST, "Password is required");
//     }
//     const hashedPassword = await bcrypt.hash(
//       payload.password,
//       Number(config.salt_rounds),
//     );
//     const user = await prisma.user.create({
//       data: {
//         ...payload,
//         password: hashedPassword,
//       },
//     });
//     return user;
//   } catch (error: unknown) {
//     if (error instanceof AppError) {
//       throw error;
//     }
//     throw new AppError(
//       httpStatus.INTERNAL_SERVER_ERROR,
//       "Failed to create user",
//     );
//   }
// };
const getUser = async () => {
    const data = null;
    //  [{
    //     id:1,
    // name:"Jon do"
    // }]
    if (!data) {
        throw new AppError_1.default(httpStatus.NOT_FOUND, "User Data Not found");
    }
    return data;
};
const getAllUsers = async () => {
    return await prisma_1.default.user.findMany({
        where: {
            isDeleted: false,
            status: "ACTIVE",
        },
        select: {
            id: true,
            name: true,
            email: true,
            profile: true,
            location: true,
            phoneNumber: true,
            status: true,
            createdAt: true,
        },
        orderBy: {
            createdAt: "desc",
        },
    });
};
const getUserById = async (id) => {
    const user = await prisma_1.default.user.findUnique({
        where: { id },
    });
    if (!user) {
        throw new AppError_1.default(httpStatus.NOT_FOUND, "User not found");
    }
    return user;
};
const updateUser = async (id, payload) => {
    const updatedUser = await prisma_1.default.user.update({
        where: { id },
        data: payload,
    });
    return updatedUser;
};
const deleteUser = async (id) => {
    const deletedUser = await prisma_1.default.user.delete({
        where: { id },
    });
    return deletedUser;
};
const userService = {
    getUser,
    createUser,
    getAllUsers,
    getUserById,
    updateUser,
    deleteUser,
};
exports.default = userService;
