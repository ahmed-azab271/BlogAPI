const Like = require('../Model/likes');
const Post = require('../Model/post');
const Comment = require('../Model/comments');
const APIError = require('../helpers/APIError');
const notificationService = require('./notifications');




const toggleLike = async (userId, targetType, targetId) => 
{
  if (!['Post', 'Comment'].includes(targetType)) 
    throw new APIError('Invalid target type. Must be Post or Comment', 400);

  let ownerId = null;

  if (targetType === 'Post') 
  {
    const post = await Post.findById(targetId);
    if (!post) throw new APIError('Post not found', 404);
    ownerId = post.userId;
  } 
  else 
  {
    const comment = await Comment.findById(targetId);
    if (!comment) throw new APIError('Comment not found', 404);
    ownerId = comment.userId;
  }

  const existingLike = await Like.findOne({userId, targetType, targetId});

  let liked;
  if (existingLike) 
  {
    await Like.findByIdAndDelete(existingLike._id);
    liked = false;
  }
  else 
  {
    await Like.create({ userId, targetType, targetId });
    liked = true;


    if (ownerId && ownerId.toString() !== userId.toString()) {
      const notificationData = { userId: ownerId, type: 'like', relatedUserId: userId };

      if (targetType === 'Post') 
        notificationData.relatedPostId = targetId;
      else 
        notificationData.relatedCommentId = targetId;
      

      notificationService.createNotification(notificationData)
      .catch((err) => console.error('Like notification creation failed:', err.message));
    }
  }

  const likesCount = await Like.countDocuments({ targetType, targetId });

  if (targetType === 'Post') 
    await Post.findByIdAndUpdate(targetId, { likes: likesCount });
  else
    await Comment.findByIdAndUpdate(targetId, { likes: likesCount });

  return { liked, likesCount };
};

const getLikesCount = async (targetType, targetId) => 
{
  const count = await Like.countDocuments({ targetType, targetId });
  return count;
};

const isLikedByUser = async (userId, targetType, targetId) => 
{
  const like = await Like.findOne({ userId, targetType, targetId });
  return !!like;
};

const getUserLikes = async (userId, query) => 
{
  let { page = 1, limit = 10 } = query;
  page = Number(page);
  limit = Number(limit);

  const likesPromise = Like.find({ userId }).populate('targetId').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit);

  const totalPromise = Like.countDocuments({ userId });
  const [likes, total] = await Promise.all([likesPromise, totalPromise]);

  const pagination = {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };

  return { likes, pagination };
};

module.exports = {toggleLike, getLikesCount, isLikedByUser, getUserLikes };
