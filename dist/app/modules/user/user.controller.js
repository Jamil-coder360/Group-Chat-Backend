"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const httpStatus = require("http-status").default;
const sendResponse_1 = __importDefault(require("../../utils/sendResponse"));
const catchAsync_1 = __importDefault(require("../../utils/catchAsync"));
const user_service_1 = __importDefault(require("./user.service"));
const createUser = (0, catchAsync_1.default)(async (req, res) => {
    const result = await user_service_1.default.createUser(req.body);
    (0, sendResponse_1.default)(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "user create successfully",
        data: result,
    });
});
const getUser = (0, catchAsync_1.default)(async (req, res) => {
    const result = await user_service_1.default.getUser();
    (0, sendResponse_1.default)(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "user fetch successfully",
        data: result,
    });
});
const getAllUsers = (0, catchAsync_1.default)(async (req, res) => {
    const result = await user_service_1.default.getAllUsers();
    (0, sendResponse_1.default)(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Users fetched successfully",
        data: result,
    });
});
const getUserById = (0, catchAsync_1.default)(async (req, res) => {
    const result = await user_service_1.default.getUserById(req.params.id);
    (0, sendResponse_1.default)(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "user fetch successfully",
        data: result,
    });
});
const updateUser = (0, catchAsync_1.default)(async (req, res) => {
    const result = await user_service_1.default.updateUser(req.params.id, req.body);
    (0, sendResponse_1.default)(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "user fetch successfully",
        data: result,
    });
});
const deleteUser = (0, catchAsync_1.default)(async (req, res) => {
    const result = await user_service_1.default.deleteUser(req.params.id);
    (0, sendResponse_1.default)(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "user fetch successfully",
        data: result,
    });
});
const userController = {
    getUser,
    createUser,
    getAllUsers,
    getUserById,
    updateUser,
    deleteUser,
};
exports.default = userController;
