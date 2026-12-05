"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const httpStatus = require("http-status").default;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const catchAsync_js_1 = __importDefault(require("../utils/catchAsync.js"));
const prisma_js_1 = __importDefault(require("../config/prisma.js"));
const AppError_js_1 = __importDefault(require("../error/AppError.js"));
const index_js_1 = require("../config/index.js");
const auth = (...userRoles) => {
    return (0, catchAsync_js_1.default)(async (req, res, next) => {
        // 1. Get token from Authorization header
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            throw new AppError_js_1.default(httpStatus.UNAUTHORIZED, "You are not authorized!");
        }
        const token = authHeader.split(" ")[1];
        if (!token) {
            throw new AppError_js_1.default(httpStatus.UNAUTHORIZED, "Access token is missing!");
        }
        // 2. Verify JWT token
        let decoded;
        try {
            decoded = jsonwebtoken_1.default.verify(token, index_js_1.config.jwt_secret);
        }
        catch (error) {
            if (error.name === "TokenExpiredError") {
                throw new AppError_js_1.default(httpStatus.UNAUTHORIZED, "Access token has expired!");
            }
            throw new AppError_js_1.default(httpStatus.UNAUTHORIZED, "Invalid access token!");
        }
        // 3. Get user information from JWT
        const { id, role } = decoded;
        if (!id || !role) {
            throw new AppError_js_1.default(httpStatus.UNAUTHORIZED, "Invalid token payload!");
        }
        // 4. Find user from database
        const isUserExist = await prisma_js_1.default.user.findUnique({
            where: {
                id: id,
            },
            include: {
                verification: true,
            },
        });
        if (!isUserExist) {
            throw new AppError_js_1.default(httpStatus.NOT_FOUND, "User not found!");
        }
        // 5. Check deleted account
        if (isUserExist.isDeleted) {
            throw new AppError_js_1.default(httpStatus.UNAUTHORIZED, "Your account is deleted!");
        }
        // 6. Check account status
        if (isUserExist.status !== "ACTIVE") {
            throw new AppError_js_1.default(httpStatus.UNAUTHORIZED, "Your account is inactive or suspended!");
        }
        // 7. Check email verification
        if (!isUserExist.verification?.status) {
            throw new AppError_js_1.default(httpStatus.UNAUTHORIZED, "Your account is not verified!");
        }
        // 8. Check user role
        if (userRoles.length > 0 &&
            !userRoles.includes(isUserExist.role)) {
            throw new AppError_js_1.default(httpStatus.FORBIDDEN, "You are not authorized!");
        }
        // 9. Set authenticated user
        req.user = {
            id: isUserExist.id,
            email: isUserExist.email,
            role: isUserExist.role,
        };
        // 10. Continue to next middleware
        next();
    });
};
exports.default = auth;
