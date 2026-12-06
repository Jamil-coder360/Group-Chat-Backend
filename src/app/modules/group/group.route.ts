
import { Router } from "express";
import auth from "../../midleware/auth";
import groupController from "./group.controller";

const router: Router = Router();

router.post("/", auth(), groupController.createGroup);
router.get("/", auth(), groupController.getMyGroups);

router.post("/join", auth(), groupController.joinGroup);

router.get("/:groupId", auth(), groupController.getGroupDetails);

router.patch("/:groupId", auth(), groupController.renameGroup);
router.delete("/:groupId", auth(), groupController.deleteGroup);

router.delete("/:groupId/leave", auth(), groupController.leaveGroup);

router.patch("/:groupId/admin", auth(), groupController.transferAdmin);

router.delete(
  "/:groupId/members/:userId",
  auth(),
  groupController.removeMember
);

router.get("/:groupId/messages", auth(), groupController.getMessages);

export const groupRouter = router;
