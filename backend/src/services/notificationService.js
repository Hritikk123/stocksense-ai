
const Notification = require("../models/Notification");
const AppError = require("../utils/AppError");

const getNotifications = async (userId) => {
  return Notification.find({ user: userId })
    .sort({ createdAt: -1 })
    .limit(50)
    .populate("relatedAlert", "targetPrice condition status");
};

const markNotificationAsRead = async (userId, notificationId) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: notificationId, user: userId },
    {
      $set: {
        isRead: true,
        readAt: new Date(),
      },
    },
    { new: true, runValidators: true }
  );

  if (!notification) {
    throw new AppError("Notification not found.", 404);
  }

  return notification;
};

const markAllNotificationsAsRead = async (userId) => {
  const result = await Notification.updateMany(
    { user: userId, isRead: false },
    {
      $set: {
        isRead: true,
        readAt: new Date(),
      },
    }
  );

  return result.modifiedCount;
};

const deleteNotification = async (userId, notificationId) => {
  const notification = await Notification.findOneAndDelete({
    _id: notificationId,
    user: userId,
  });

  if (!notification) {
    throw new AppError("Notification not found.", 404);
  }

  return notification;
};

module.exports = {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
};
