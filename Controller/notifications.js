const notificationServices = require('../Service/notifications');
const APIError = require('../helpers/APIError');

const getNotifications = async (req, res, next) => 
{
  try 
  {
    const userId = req.user.userId;
    const { notifications, pagination } = await notificationServices.getUserNotifications(userId, req.query);
    res.status(200).json({ message: 'Notifications fetched successfully', data: notifications, pagination });
  } 
  catch (error) 
  {
    next(error);
  }
};

const markAsRead = async (req, res, next) => 
{
  try 
  {
    const notificationId = req.params.id;
    const userId = req.user.userId;
    const notification = await notificationServices.markAsRead(notificationId, userId);
    res.status(200).json({ message: 'Notification marked as read', data: notification });
  } 
  catch (error) 
  {
    next(error);
  }
};

const markAllAsRead = async (req, res, next) => 
{
  try 
  {
    const userId = req.user.userId;
    const result = await notificationServices.markAllAsRead(userId);
    res.status(200).json({ message: 'All notifications marked as read', data: result });
  } 
  catch (error) 
  {
    next(error);
  }
};

const deleteNotification = async (req, res, next) => 
{
  try 
  {
    const notificationId = req.params.id;
    const userId = req.user.userId;
    await notificationServices.deleteNotification(notificationId, userId);
    res.status(200).json({ message: 'Notification deleted successfully' });
  } 
  catch (error) 
  {
    next(error);
  }
};

const deleteAllNotifications = async (req, res, next) => 
{
  try 
  {
    const userId = req.user.userId;
    await notificationServices.deleteAllNotifications(userId);
    res.status(200).json({ message: 'All notifications deleted successfully' });
  } 
  catch (error) 
  {
    next(error);
  }
};

module.exports = { getNotifications, markAsRead, markAllAsRead, deleteNotification, deleteAllNotifications };
