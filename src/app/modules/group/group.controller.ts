
import catchAsync from "../../utils/catchAsync";
import sendResponse from "../../utils/sendResponse";
import groupService from "./group.service";

const createGroup = catchAsync(async (req, res) => {
  const result = await groupService.createGroup(
    req.user!.id,
    req.body.name
  );

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "Group created successfully",
    data: result,
  });
});

const getMyGroups = catchAsync(async (req, res) => {
  const result = await groupService.getMyGroups(req.user!.id);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Groups retrieved successfully",
    data: result,
  });
});

const getGroupDetails = catchAsync(async (req, res) => {
  const result = await groupService.getGroupDetails(
    req.params.groupId as string,
    req.user!.id
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Group details retrieved successfully",
    data: result,
  });
});

const joinGroup = catchAsync(async (req, res) => {
  const result = await groupService.joinGroup(
    req.user!.id,
    req.body.inviteCode
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Joined group successfully",
    data: result,
  });
});

const renameGroup = catchAsync(async (req, res) => {
  const result = await groupService.renameGroup(
    req.params.groupId as string,
    req.user!.id,
    req.body.name
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Group renamed successfully",
    data: result,
  });
});

const deleteGroup = catchAsync(async (req, res) => {
  const result = await groupService.deleteGroup(
    req.params.groupId as string,
    req.user!.id
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Group deleted successfully",
    data: result,
  });
});

const leaveGroup = catchAsync(async (req, res) => {
  const result = await groupService.leaveGroup(
    req.params.groupId as string,
    req.user!.id
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Left group successfully",
    data: result,
  });
});

const transferAdmin = catchAsync(async (req, res) => {
  const result = await groupService.transferAdmin(
    req.params.groupId as string,
    req.user!.id,
    req.body.userId
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Admin transferred successfully",
    data: result,
  });
});

const removeMember = catchAsync(async (req, res) => {
  const result = await groupService.removeMember(
    req.params.groupId as string,
    req.user!.id,
    req.params.userId as string
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Member removed successfully",
    data: result,
  });
});

const getMessages = catchAsync(async (req, res) => {
  const result = await groupService.getMessages(
    req.params.groupId as string,
    req.user!.id,
    req.query.cursor as string | undefined,
    Number(req.query.limit) || 20
  );

  sendResponse(res, {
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

export default groupController;
