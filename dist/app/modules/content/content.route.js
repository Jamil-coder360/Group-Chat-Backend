"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.contentRouter = void 0;
const express_1 = require("express");
const content_controller_1 = __importDefault(require("./content.controller"));
const router = (0, express_1.Router)();
router.patch('/:id', content_controller_1.default.updateContents);
router.get('/', content_controller_1.default.getContents);
exports.contentRouter = router;
