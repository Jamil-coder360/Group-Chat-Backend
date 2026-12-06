import { Router } from "express";
import { notificationController } from "./notification.controller";
import auth from "../../midleware/auth";

const router:Router=Router();
router.patch('/', auth(), notificationController.readNotification);
router.delete('/', auth(), notificationController.deleteNotification);
router.get('/', auth(), notificationController.getNotification);
export const notificationRoute = router