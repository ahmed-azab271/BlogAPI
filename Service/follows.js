const Follow = require('../Model/follows');
const User = require('../Model/user');
const APIError = require('../helpers/APIError');
const notificationService = require('./notifications');

const followUser = async (followerId, followingId) => 
{
  if (followerId === followingId) 
    throw new APIError('You cannot follow yourself', 400);
  
  const targetUser = await User.findById(followingId);
  
  if (!targetUser) 
    throw new APIError('User not found', 404);

  const existingFollow = await Follow.findOne({ followerId, followingId });
  if (existingFollow) 
    throw new APIError('Already following this user', 400);

  const follow = await Follow.create({ followerId, followingId });

  notificationService.createNotification({
    userId: followingId,
    type: 'follow',
    relatedUserId: followerId,
  }).catch((err) => console.error('Follow notification creation failed:', err.message));

  return follow;
};

const unfollowUser = async (followerId, followingId) => 
{
  if (followerId === followingId) 
    throw new APIError('You cannot unfollow yourself', 400);

  const follow = await Follow.findOneAndDelete({ followerId, followingId });
  if (!follow) 
    throw new APIError('Not following this user', 404);

  return follow;
};

const getFollowers = async (userId, query) => 
{
  const { page = 1, limit = 10 } = query;
  const skip = (page - 1) * limit;

  const user = await User.findById(userId);
  if (!user) 
    throw new APIError('User not found', 404);

  const followersPromise = Follow.find({ followingId: userId })
    .populate('followerId', 'name email profilePicture')
    .skip(skip)
    .limit(Number(limit))
    .sort({ createdAt: -1 });

  const totalPromise = Follow.countDocuments({ followingId: userId });

  const [followers, total] = await Promise.all([followersPromise, totalPromise]);

  const pagination = {
    page: Number(page),
    limit: Number(limit),
    total,
    totalPages: Math.ceil(total / limit),
  };

  return { followers: followers.map(f => f.followerId), pagination };
};

const getFollowing = async (userId, query) => 
{
  const { page = 1, limit = 10 } = query;
  const skip = (page - 1) * limit;

  const user = await User.findById(userId);
  if (!user) 
    throw new APIError('User not found', 404);

  const followingPromise = Follow.find({ followerId: userId })
    .populate('followingId', 'name email profilePicture')
    .skip(skip)
    .limit(Number(limit))
    .sort({ createdAt: -1 });

  const totalPromise = Follow.countDocuments({ followerId: userId });

  const [following, total] = await Promise.all([followingPromise, totalPromise]);

  const pagination = {
    page: Number(page),
    limit: Number(limit),
    total,
    totalPages: Math.ceil(total / limit),
  };

  return { following: following.map(f => f.followingId), pagination };
};

const getFollowersCount = async (userId) => 
{
  const count = await Follow.countDocuments({ followingId: userId });
  return count;
};

const getFollowingCount = async (userId) => 
{
  const count = await Follow.countDocuments({ followerId: userId });
  return count;
};

module.exports = { followUser, unfollowUser, getFollowers, getFollowing, getFollowersCount, getFollowingCount };
