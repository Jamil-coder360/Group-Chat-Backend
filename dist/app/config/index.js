"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.config = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
exports.config = {
    port: process.env.PORT || 5000,
    database_url: process.env.DATABASE_URL,
    ip: process.env.IP || "localhost",
    jwt_secret: process.env.JWT_SECRET || "secret",
    salt_rounds: process.env.SALT_ROUNDS || 10,
    smtp_host: process.env.SMTP_HOST,
    nodemailer_host_email: process.env.NODEMAILER_HOST_EMAIL,
    nodemailer_host_pass: process.env.NODEMAILER_HOST_PASS,
    nodemailer_port: Number(process.env.SMTP_PORT) || 587,
    jwt_access_expires_in: process.env.JWT_ACCESS_EXPIRES_IN || "3d",
    jwt_refresh_expires_in: process.env.JWT_REFRESH_EXPIRES_IN || "7d",
    socket_port: process.env.SOCKET_PORT,
};
