"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const catchAsync_1 = __importDefault(require("../../utils/catchAsync"));
const sendResponse_1 = __importDefault(require("../../utils/sendResponse"));
const group_service_1 = __importDefault(require("./group.service"));
const createGroup = (0, catchAsync_1.default)(async (req, res) => {
    const result = await group_service_1.default.createGroup(req.user.id, req.body.name);
    (0, sendResponse_1.default)(res, {
        statusCode: 201,
        success: true,
        message: "Group created successfully",
        data: result,
    });
});
const getMyGroups = (0, catchAsync_1.default)(async (req, res) => {
    const result = await group_service_1.default.getMyGroups(req.user.id);
    (0, sendResponse_1.default)(res, {
        statusCode: 200,
        success: true,
        message: "Groups retrieved successfully",
        data: result,
    });
});
const getGroupDetails = (0, catchAsync_1.default)(async (req, res) => {
    const result = await group_service_1.default.getGroupDetails(req.params.groupId, req.user.id);
    (0, sendResponse_1.default)(res, {
        statusCode: 200,
        success: true,
        message: "Group details retrieved successfully",
        data: result,
    });
});
const joinGroup = (0, catchAsync_1.default)(async (req, res) => {
    const result = await group_service_1.default.joinGroup(req.user.id, req.body.inviteCode);
    (0, sendResponse_1.default)(res, {
        statusCode: 200,
        success: true,
        message: "Joined group successfully",
        data: result,
    });
});
const renameGroup = (0, catchAsync_1.default)(async (req, res) => {
    const result = await group_service_1.default.renameGroup(req.params.groupId, req.user.id, req.body.name);
    (0, sendResponse_1.default)(res, {
        statusCode: 200,
        success: true,
        message: "Group renamed successfully",
        data: result,
    });
});
const deleteGroup = (0, catchAsync_1.default)(async (req, res) => {
    const result = await group_service_1.default.deleteGroup(req.params.groupId, req.user.id);
    (0, sendResponse_1.default)(res, {
        statusCode: 200,
        success: true,
        message: "Group deleted successfully",
        data: result,
    });
});
const leaveGroup = (0, catchAsync_1.default)(async (req, res) => {
    const result = await group_service_1.default.leaveGroup(req.params.groupId, req.user.id);
    (0, sendResponse_1.default)(res, {
        statusCode: 200,
        success: true,
        message: "Left group successfully",
        data: result,
    });
});
const transferAdmin = (0, catchAsync_1.default)(async (req, res) => {
    const result = await group_service_1.default.transferAdmin(req.params.groupId, req.user.id, req.body.userId);
    (0, sendResponse_1.default)(res, {
        statusCode: 200,
        success: true,
        message: "Admin transferred successfully",
        data: result,
    });
});
const removeMember = (0, catchAsync_1.default)(async (req, res) => {
    const result = await group_service_1.default.removeMember(req.params.groupId, req.user.id, req.params.userId);
    (0, sendResponse_1.default)(res, {
        statusCode: 200,
        success: true,
        message: "Member removed successfully",
        data: result,
    });
});
const getMessages = (0, catchAsync_1.default)(async (req, res) => {
    const result = await group_service_1.default.getMessages(req.params.groupId, req.user.id, req.query.cursor, Number(req.query.limit) || 20);
    (0, sendResponse_1.default)(res, {
        statusCode: 200,
        success: true,
        message: "Messages retrieved successfully",
        data: result,
    });
});
const groupController = {
    createGroup,
    getMyGroups,
    getGroupDetails,
    joinGroup,
    renameGroup,
    deleteGroup,
    leaveGroup,
    transferAdmin,
    removeMember,
    getMessages,
};
exports.default = groupController;
