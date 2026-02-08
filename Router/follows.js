const express = require('express');
const followController = require('../Controller/follows');
const authenticate = require('../middlewares/authenticate');

const router = express.Router();

router.post('/:userId/follow', authenticate, followController.followUser);
router.delete('/:userId/follow', authenticate, followController.unfollowUser);
router.get('/:userId/followers', followController.getFollowers);
router.get('/:userId/following', followController.getFollowing);

module.exports = router;
