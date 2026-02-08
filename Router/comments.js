const express = require('express');
const commentController = require('../Controller/comments');
const authenticate = require('../middlewares/authenticate');
const validate = require('../middlewares/validation');
const commentSchemas = require('../schemas/comments');

const router = express.Router();

router.post('/', authenticate, validate(commentSchemas.createCommentSchema), commentController.createComment);
router.get('/', validate(commentSchemas.getCommentsSchema), commentController.getAllComments);
router.get('/posts/:postId', validate(commentSchemas.getCommentsByPostSchema), commentController.getCommentsByPost);
router.get('/:id', commentController.getCommentById);
router.patch('/:id', authenticate, validate(commentSchemas.updateCommentSchema), commentController.updateComment);
router.delete('/:id', authenticate, commentController.deleteComment);

module.exports = router;
