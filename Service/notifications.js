const Notification = require('../Model/notifications');
const APIError = require('../helpers/APIError');

const createNotification = async (notificationData) => 
{
  const notification = await Notification.create(notificationData);
  return notification.populate(['userId', 'relatedUserId', 'relatedPostId', 'relatedCommentId']);
};

const getUserNotifications = async (userId, query = {}) => 
{
  const { page = 1, limit = 10, unreadOnly = false } = query;
  const skip = (page - 1) * limit;

  const filter = { userId };
  if (unreadOnly === 'true' || unreadOnly === true) 
    filter.read = false;

  const notificationsPromise = Notification.find(filter)
    .populate('relatedUserId', 'name email profilePicture')
    .populate('relatedPostId', 'title')
    .populate('relatedCommentId', 'content')
    .skip(skip)
    .limit(Number(limit))
    .sort({ createdAt: -1 });

  const totalPromise = Notification.countDocuments(filter);

  const [notifications, total] = await Promise.all([notificationsPromise, totalPromise]);

  const pagination = {
    page: Number(page),
    limit: Number(limit),
    total,
    totalPages: Math.ceil(total / limit),
  };

  return { notifications, pagination };
};

const markAsRead = async (notificationId, userId) => 
{
  const notification = await Notification.findOneAndUpdate({ _id: notificationId, userId },{ read: true },{ new: true })
  .populate(['relatedUserId', 'relatedPostId', 'relatedCommentId']);

  if (!notification) 
    throw new APIError('Notification not found', 404);

  return notification;
};

const markAllAsRead = async (userId) => 
{
  const result = await Notification.updateMany({ userId, read: false },{ read: true });

  return result;
};

const deleteNotification = async (notificationId, userId) => 
{
  const notification = await Notification.findOneAndDelete({ _id: notificationId, userId });

  if (!notification) 
    throw new APIError('Notification not found', 404);

  return notification;
};

const deleteAllNotifications = async (userId) => 
{
  const result = await Notification.deleteMany({ userId });
  return result;
};

module.exports = { createNotification, getUserNotifications, markAsRead, markAllAsRead, deleteNotification, deleteAllNotifications };
