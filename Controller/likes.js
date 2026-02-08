const likeService = require('../Service/likes');
const APIError = require('../helpers/APIError');

const toggleLike = async (req, res, next) => 
{
  try 
  {
    const userId = req.user.userId;
    const { targetType, targetId } = req.body;
    const result = await likeService.toggleLike(userId, targetType, targetId);
    res.status(200).json({
      message: result.liked ? 'Liked successfully' : 'Unliked successfully',
      data: result,
    });
  } 
  catch (error) 
  {
    next(error);
  }
};

const getLikesCount = async (req, res, next) => 
{
  try 
  {
    const { targetType, targetId } = req.query;
    const count = await likeService.getLikesCount(targetType, targetId);
    res.status(200).json({
      message: 'Likes count fetched successfully',
      data: { likesCount: count },
    });
  } 
  catch (error) 
  {
    next(error);
  }
};

const checkLiked = async (req, res, next) => 
{
  try 
  {
    const userId = req.user.userId;
    const { targetType, targetId } = req.query;
    const liked = await likeService.isLikedByUser(userId, targetType, targetId);
    res.status(200).json({
      message: 'Check completed successfully',
      data: { liked },
    });
  } 
  catch (error) 
  {
    next(error);
  }
};

const getUserLikes = async (req, res, next) => 
{
  try 
  {
    const userId = req.params.userId;
    const { likes, pagination } = await likeService.getUserLikes(userId, req.query);
    res.status(200).json({
      message: 'User likes fetched successfully',
      data: likes,
      pagination,
    });
  } 
  catch (error) 
  {
    next(error);
  }
};

module.exports = { toggleLike, getLikesCount, checkLiked, getUserLikes};
