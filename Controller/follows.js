const followServices = require('../Service/follows');
const APIError = require('../helpers/APIError');

const followUser = async (req, res, next) => 
{
  try 
  {
    const followerId = req.user.userId;
    const followingId = req.params.userId;
    await followServices.followUser(followerId, followingId);

    res.status(201).json({ message: 'User followed successfully' });
  } catch (error) 
  {
    next(error);
  }
};

const unfollowUser = async (req, res, next) => 
{
  try 
  {
    const followerId = req.user.userId;
    const followingId = req.params.userId;
    await followServices.unfollowUser(followerId, followingId);

    res.status(200).json({ message: 'User unfollowed successfully' });
  } 
  catch (error) 
  {
    next(error);
  }
};

const getFollowers = async (req, res, next) => 
{
  try 
  {
    const { followers, pagination } = await followServices.getFollowers(req.params.userId, req.query);
    res.status(200).json({ message: 'Followers fetched successfully', data: followers, pagination });
  } 
  catch (error) 
  {
    next(error);
  }
};

const getFollowing = async (req, res, next) => 
{
  try 
  {
    const { following, pagination } = await followServices.getFollowing(req.params.userId, req.query);
    res.status(200).json({ message: 'Following list fetched successfully', data: following, pagination });
  } 
  catch (error) 
  {
    next(error);
  }
};

module.exports = { followUser, unfollowUser, getFollowers, getFollowing };
