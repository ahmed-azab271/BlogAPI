const express = require('express');
const likeController = require('../Controller/likes');
const authenticate = require('../middlewares/authenticate');
const validate = require('../middlewares/validation');
const likeSchemas = require('../schemas/likes');

const router = express.Router();

router.post( '/', authenticate, validate(likeSchemas.toggleLikeSchema), likeController.toggleLike);
router.get( '/count', validate(likeSchemas.getLikesCountSchema), likeController.getLikesCount );
router.get( '/check', authenticate, validate(likeSchemas.checkLikedSchema), likeController.checkLiked );
router.get( '/users/:userId', validate(likeSchemas.getUserLikesSchema), likeController.getUserLikes );

module.exports = router;
