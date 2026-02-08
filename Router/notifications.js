const express = require('express');
const notificationController = require('../Controller/notifications');
const authenticate = require('../middlewares/authenticate');
const validate = require('../middlewares/validation');

const router = express.Router();

router.use(authenticate);

router.get('/', notificationController.getNotifications);
router.patch('/:id/read', notificationController.markAsRead);
router.patch('/read-all', notificationController.markAllAsRead);
router.delete('/:id', notificationController.deleteNotification);
router.delete('/', notificationController.deleteAllNotifications);

module.exports = router;
