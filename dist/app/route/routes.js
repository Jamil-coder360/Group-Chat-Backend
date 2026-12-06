"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const user_route_1 = require("../modules/user/user.route");
const otp_route_1 = require("../modules/otp/otp.route");
const auth_route_1 = require("../modules/auth/auth.route");
const notification_route_1 = require("../modules/notification/notification.route");
const content_route_1 = require("../modules/content/content.route");
const chat_route_1 = require("../modules/chat/chat.route");
const group_route_1 = require("../modules/group/group.route");
const router = (0, express_1.Router)();
const moduleroute = [
    {
        path: "/user",
        route: user_route_1.userRouter,
    },
    {
        path: "/otp",
        route: otp_route_1.otpRouter,
    }, {
        path: "/auth",
        route: auth_route_1.authRoutes,
    },
    {
        path: "/notification",
        route: notification_route_1.notificationRoute
    },
    {
        path: "/content",
        route: content_route_1.contentRouter
    },
    {
        path: "/chats",
        route: chat_route_1.chatRouter,
    },
    {
        path: "/groups",
        route: group_route_1.groupRouter,
    },
];
moduleroute.forEach((route) => router.use(route.path, route.route));
exports.default = router;
