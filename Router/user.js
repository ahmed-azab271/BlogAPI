const userController = require('../Controller/user');
const likeController = require('../Controller/likes');
const bookmarkController = require('../Controller/bookmarks');
const express = require('express');
const schemas = require('../schemas');
const validate = require('../middlewares/validation');
const authenticate = require('../middlewares/authenticate');
const restrictTo = require('../middlewares/restrictTo');
const { profilePictureUpload } = require('../middlewares/upload');

const router = express.Router();

router.post('/sign-up', validate(schemas.signUpSchema), userController.signUp);
router.post('/sign-in', validate(schemas.signInSchema), userController.signIn);
router.post('/forgot-password', validate(schemas.users.forgotPasswordSchema), userController.forgotPassword);
router.post('/reset-password', validate(schemas.users.resetPasswordSchema), userController.resetPassword);
router.get('/search', validate(schemas.searchUserSchema), userController.searchUsers);

router.get('/', validate(schemas.getAllUsersSchema), userController.getAllUsers);
router.patch('/change-password', authenticate, validate(schemas.users.changePasswordSchema), userController.changePassword);
router.post('/profile-picture', authenticate, profilePictureUpload, userController.uploadProfilePicture);
router.delete('/profile-picture', authenticate, userController.deleteProfilePicture);
router.get('/bookmarks', authenticate, validate(schemas.getAllUsersSchema), bookmarkController.getUserBookmarks);
router.get('/:userId/likes', authenticate, validate(schemas.likes.getUserLikesSchema), likeController.getUserLikes);
router.get('/:id', authenticate, restrictTo(['admin']), userController.getUserById);
router.patch('/:id', authenticate, restrictTo(['admin']), validate(schemas.updateUserSchema), userController.updateUserById);
router.delete('/:id', authenticate, restrictTo(['admin']), userController.deleteUserById);

module.exports = router;