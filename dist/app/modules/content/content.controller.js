"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const catchAsync_1 = __importDefault(require("../../utils/catchAsync"));
const sendResponse_1 = __importDefault(require("../../utils/sendResponse"));
const content_service_1 = __importDefault(require("./content.service"));
const getContents = (0, catchAsync_1.default)(async (req, res) => {
    const result = await content_service_1.default.getContents(req.query);
    (0, sendResponse_1.default)(res, {
        statusCode: 200,
        success: true,
        message: 'Contents fetched successfully',
        data: result,
    });
});
const updateContents = (0, catchAsync_1.default)(async (req, res) => {
    const result = await content_service_1.default.updateContents(req.params.id, req.body);
    (0, sendResponse_1.default)(res, {
        statusCode: 200,
        success: true,
        message: 'Contents fetched successfully',
        data: result,
    });
});
const contentController = {
    getContents,
    updateContents
};
exports.default = contentController;
