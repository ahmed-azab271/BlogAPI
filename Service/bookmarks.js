const Bookmark = require('../Model/bookmarks');
const Post = require('../Model/post');
const APIError = require('../helpers/APIError');

const bookmarkPost = async (userId, postId) => 
{
  const post = await Post.findById(postId);
  if (!post) 
    throw new APIError('Post not found', 404);

  const existingBookmark = await Bookmark.findOne({ userId, postId });
  if (existingBookmark) 
    throw new APIError('Post already bookmarked', 400);

  const bookmark = await Bookmark.create({ userId, postId });
  return bookmark;
};

const removeBookmark = async (userId, postId) => 
{
  const bookmark = await Bookmark.findOneAndDelete({ userId, postId });
  if (!bookmark) 
    throw new APIError('Bookmark not found', 404);

  return bookmark;
};

const getUserBookmarks = async (userId, query) => 
{
  const { page = 1, limit = 10 } = query;
  const skip = (page - 1) * limit;

  const bookmarksPromise = Bookmark.find({ userId })
    .populate({
      path: 'postId',
      select: 'title content author tags views likes createdAt images',
      populate: { path: 'userId', select: 'name email profilePicture' }
    }).skip(skip).limit(Number(limit)).sort({ createdAt: -1 });

  const totalPromise = Bookmark.countDocuments({ userId });

  const [bookmarks, total] = await Promise.all([bookmarksPromise, totalPromise]);

  const pagination = {
    page: Number(page),
    limit: Number(limit),
    total,
    totalPages: Math.ceil(total / limit),
  };

  const posts = bookmarks.map(b => b.postId);

  return { posts, pagination };
};

module.exports = { bookmarkPost, removeBookmark, getUserBookmarks };
