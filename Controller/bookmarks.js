const bookmarkServices = require('../Service/bookmarks');
const APIError = require('../helpers/APIError');

const bookmarkPost = async (req, res, next) => 
{
  try 
  {
    const userId = req.user.userId;
    const postId = req.params.postId;
    await bookmarkServices.bookmarkPost(userId, postId);
    res.status(201).json({ message: 'Post bookmarked successfully' });
  } 
  catch (error) 
  {
    next(error);
  }
};

const removeBookmark = async (req, res, next) => 
{
  try 
  {
    const userId = req.user.userId;
    const postId = req.params.postId;
    await bookmarkServices.removeBookmark(userId, postId);
    res.status(200).json({ message: 'Bookmark removed successfully' });
  } 
  catch (error) 
  {
    next(error);
  }
};

const getUserBookmarks = async (req, res, next) => 
{
  try 
  {
    const userId = req.user.userId;
    const { posts, pagination } = await bookmarkServices.getUserBookmarks(userId, req.query);
    res.status(200).json({ message: 'Bookmarks fetched successfully', data: posts, pagination });
  } 
  catch (error) 
  {
    next(error);
  }
};

module.exports = { bookmarkPost, removeBookmark, getUserBookmarks };
