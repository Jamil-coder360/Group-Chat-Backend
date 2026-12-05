"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendMail = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
const config_1 = require("../config");
// import config from "../config";
const sendMail = async (to, subject, text, attachments = []) => {
    //       console.log({
    //     user: config.nodemailer_host_email,
    //     pass: config.nodemailer_host_pass,
    //   });
    const transporter = nodemailer_1.default.createTransport({
        host: config_1.config.smtp_host,
        port: 587,
        secure: false, // use STARTTLS (upgrade connection to TLS after connecting)
        auth: {
            user: config_1.config.nodemailer_host_email,
            pass: config_1.config.nodemailer_host_pass,
        },
    });
    await transporter.sendMail({
        from: config_1.config.nodemailer_host_email,
        to,
        subject,
        html: text, // html body (OTP template)
        attachments,
    });
};
exports.sendMail = sendMail;
