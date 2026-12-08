
const catchAsync = require("../utils/catchAsync");

const notificationService = require("../services/notificationService");

const getNotifications = catchAsync(async (req, res) => {
  const notifications = await notificationService.getNotifications(
    req.user._id
  );

  res.status(200).json({
    status: "success",
    results: notifications.length,
    data: { notifications },
  });
});

const markNotificationAsRead = catchAsync(async (req, res) => {
  const notification =
    await notificationService.markNotificationAsRead(
      req.user._id,
      req.params.notificationId
    );

  res.status(200).json({
    status: "success",
    data: { notification },
  });
});

const markAllNotificationsAsRead = catchAsync(async (req, res) => {
  const modifiedCount =
    await notificationService.markAllNotificationsAsRead(req.user._id);

  res.status(200).json({
    status: "success",
    message: "Notifications marked as read.",
    data: { modifiedCount },
  });
});

const deleteNotification = catchAsync(async (req, res) => {
  await notificationService.deleteNotification(
    req.user._id,
    req.params.notificationId
  );

  res.status(200).json({
    status: "success",
    message: "Notification deleted successfully.",
  });
});

module.exports = {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
};
