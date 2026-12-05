"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendMail = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
const config_1 = require("../config");
const sendMail = async (to, subject, text, attachments = []) => {
    const transporter = nodemailer_1.default.createTransport({
        host: config_1.config.smtp_host,
        port: config_1.config.nodemailer_port,
        secure: false,
        auth: {
            user: config_1.config.nodemailer_host_email,
            pass: config_1.config.nodemailer_host_pass,
        },
    });
    const info = await transporter.sendMail({
        from: `"Your App" <${config_1.config.nodemailer_host_email}>`,
        to: to,
        subject: subject,
        text: text,
        html: text,
        attachments: attachments,
    });
    console.log("Accepted:", info.accepted);
    console.log("Rejected:", info.rejected);
    console.log("Response:", info.response);
    return info;
};
exports.sendMail = sendMail;
