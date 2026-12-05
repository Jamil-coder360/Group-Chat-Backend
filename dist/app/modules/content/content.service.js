"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const prisma_1 = __importDefault(require("../../config/prisma"));
const AppError_1 = __importDefault(require("../../error/AppError"));
const httpStatus = require("http-status").default;
const createContents = async (payload) => {
    const isExists = await prisma_1.default.contents.findFirst();
    if (!isExists) {
        const result = await prisma_1.default.contents.create({
            data: payload,
        });
        return result;
    }
    return null;
};
const updateContents = async (id, payload) => {
    const result = await prisma_1.default.contents.update({
        where: { id },
        data: payload,
    });
    if (!result)
        throw new AppError_1.default(httpStatus.BAD_REQUEST, 'Failed to update contents');
    return result;
};
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const getContents = async (query) => {
    const result = await prisma_1.default.contents.findFirst();
    if (!query?.key) {
        return result;
    }
    const key = query.key;
    return result ? { [key]: result[key] } : { [key]: null };
};
const contentService = {
    createContents,
    getContents,
    updateContents
};
exports.default = contentService;
