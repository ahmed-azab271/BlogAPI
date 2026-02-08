const express = require('express');
const postController = require('../Controller/post');
const commentController = require('../Controller/comments');
const bookmarkController = require('../Controller/bookmarks');
const authenticate = require('../middlewares/authenticate');
const validate = require('../middlewares/validation');
const postSchemas = require('../schemas/posts');
const { postImagesUpload } = require('../middlewares/upload');
const restrictTo = require('../middlewares/restrictTo');

const route = express.Router();

route.get('/:postId/comments', validate(postSchemas.getCommentsByPostSchema), commentController.getCommentsByPost);
route.get('/search', validate(postSchemas.searchPost), postController.searchPosts);
route.post('/:id/view', postController.incrementPostView);

route.use(authenticate);

route.get('/drafts', validate(postSchemas.getAllPosts), postController.getDrafts);
route.post('/:id/publish', postController.publishPost);
route.post('/:id/schedule', validate(postSchemas.schedulePost), postController.schedulePost);
route.post('/', validate(postSchemas.createPost), postController.createPost);
route.get('/', validate(postSchemas.getAllPosts), postController.getAllPosts);
route.post('/:id/images', postImagesUpload, postController.uploadPostImages);
route.delete('/:id/images/:imageId', postController.deletePostImage);
route.post('/:postId/bookmark', authenticate, bookmarkController.bookmarkPost);
route.delete('/:postId/bookmark', authenticate, bookmarkController.removeBookmark);
route.get('/:id', postController.getPostById);
route.patch('/:id', validate(postSchemas.updatePost), postController.updatedPostbyId);
route.delete('/:id', postController.deletePostById);

module.exports = route;

