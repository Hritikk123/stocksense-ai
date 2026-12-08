
const express = require("express");
const { param } = require("express-validator");

const { protect } = require("../middleware/authMiddleware");
const validateRequest = require("../middleware/validateRequest");

const {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
} = require("../controllers/notificationController");

const router = express.Router();

router.use(protect);

router.get("/", getNotifications);

router.patch("/read-all", markAllNotificationsAsRead);

router.patch(
  "/:notificationId/read",
  param("notificationId").isMongoId().withMessage("Invalid notification ID."),
  validateRequest,
  markNotificationAsRead
);

router.delete(
  "/:notificationId",
  param("notificationId").isMongoId().withMessage("Invalid notification ID."),
  validateRequest,
  deleteNotification
);

module.exports = router;
