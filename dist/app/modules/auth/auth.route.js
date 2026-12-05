"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authRoutes = void 0;
const express_1 = require("express");
// import { USER_ROLE } from '../users/user.constants.js';
const auth_controller_js_1 = __importDefault(require("./auth.controller.js"));
const auth_js_1 = __importDefault(require("../../midleware/auth.js"));
const client_1 = require("@prisma/client");
const router = (0, express_1.Router)();
router.post('/login', auth_controller_js_1.default.login);
// router.post('/refresh-token', authController.refreshToken);
router.patch("/change-password", (0, auth_js_1.default)(client_1.Role.SUPERADMIN, client_1.Role.SubADMIN, client_1.Role.ADMIN, client_1.Role.USER), auth_controller_js_1.default.changePassword);
// router.patch('/forgot-password', authControllers.forgotPassword);
// router.patch('/reset-password', authControllers.resetPassword);
exports.authRoutes = router;
