const Post = require('../Model/post');
const APIError = require('../helpers/APIError');


const createPost = async (data, userId) => 
{
  const post = await Post.create({ ...data, userId});
  return post;
};


const getAllPosts = async (query, authenticatedUserId) => 
{
  let { page = 1, limit = 10 } = query;

  page = Number(page);
  limit = Number(limit);

  const postPromise = Post.find().populate('userId', 'name email') .skip((page - 1) * limit) .limit(limit);
  const totalPromise = Post.countDocuments();
  const [posts, total] = await Promise.all([postPromise, totalPromise]);

  const postsWithOwnerFlag = posts.map(post => 
{
    const postObj = post.toObject();
    postObj.isOwner = postObj.userId && postObj.userId._id.toString() === authenticatedUserId.toString();
    return postObj;
  });

  const pagination = { page, limit, total,
    totalPages: Math.ceil(total / limit),
  };

  return { posts: postsWithOwnerFlag, pagination };
};




const getPostById = async (id, authenticatedUserId) => 
{
    const post = await Post.findOne({ _id: id }) .populate('userId', 'name email');

    if (!post)
        return null;

    const postObj = post.toObject();

    postObj.isOwner = postObj.userId && postObj.userId._id.toString() === authenticatedUserId.toString();

    return postObj;
}



const updatePost = async (id, data, authenticatedUserId) => 
{
    const post = await Post.findOne({ _id: id });

    if (!post)
        return null;

    if (post.userId.toString() !== authenticatedUserId.toString())
        throw new APIError('You are not allowed to update this post', 403);

    const updatedPost = await Post.findOneAndUpdate( { _id: id }, data, { new: true }
    );

    return updatedPost;
}


const deletePost = async (id, authenticatedUserId) => 
{
    const post = await Post.findOne({ _id: id });

    if (!post)
        return null;

    if (post.userId.toString() !== authenticatedUserId.toString())
        throw new APIError('You are not allowed to delete this post', 403);

    const deletedPost = await Post.findOneAndDelete({ _id: id });

    return deletedPost;
}



const addPostImages = async (postId, imageUrls, userId) => 
{
  const post = await Post.findById(postId);

  if (!post) return null;
  if (post.userId.toString() !== userId.toString()) throw new APIError('Not allowed', 403);

  post.images = post.images || [];
  post.images.push(...imageUrls);
  await post.save();

  return post;
};

const removePostImage = async (postId, imageUrlOrId, userId) => 
{
  const post = await Post.findById(postId);

  if (!post) return null;
  if (post.userId.toString() !== userId.toString()) throw new APIError('Not allowed', 403);

  post.images = (post.images || []).filter((img) => img !== imageUrlOrId && !img.includes(imageUrlOrId));
  await post.save();

  return post;
};

const incrementView = async (postId) => 
{
  const post = await Post.findByIdAndUpdate(postId, { $inc: { views: 1 } }, { new: true });
  return post;
};

const searchPosts = async (query, filters = {}, authenticatedUserId) => 
{
  const { q, page = 1, limit = 10, tags, startDate, endDate } = { ...query, ...filters };
  
  const searchQuery = { $text: { $search: q },status: 'published' };

  if (tags) 
  {
    const tagsArray = tags.split(',').map(tag => tag.trim());
    searchQuery.tags = { $in: tagsArray };
  }

  if (startDate || endDate) 
  {
    searchQuery.createdAt = {};
    if (startDate) searchQuery.createdAt.$gte = new Date(startDate);
    if (endDate) searchQuery.createdAt.$lte = new Date(endDate);
  }

  const skip = (page - 1) * limit;
  const postsPromise = Post.find(searchQuery).populate('userId', 'name email profilePicture').skip(skip).limit(Number(limit))
  .sort({ score: { $meta: 'textScore' } });
  
  const totalPromise = Post.countDocuments(searchQuery);

  const [posts, total] = await Promise.all([postsPromise, totalPromise]);

  const postsWithOwnerFlag = posts.map(post => 
  {
    const postObj = post.toObject();
    postObj.isOwner = postObj.userId && postObj.userId._id.toString() === authenticatedUserId.toString();
    return postObj;
  });

  const pagination = { 
    page: Number(page), 
    limit: Number(limit), 
    total,
    totalPages: Math.ceil(total / limit),
  };

  return { posts: postsWithOwnerFlag, pagination };
};

const getDrafts = async (userId, query) => 
{
  const { page = 1, limit = 10 } = query;
  
  const skip = (page - 1) * limit;
  const draftsPromise = Post.find({ userId, status: 'draft' }).populate('userId', 'name email profilePicture').skip(skip)
  .limit(Number(limit))
  .sort({ createdAt: -1 });
  
  const totalPromise = Post.countDocuments({ userId, status: 'draft' });

  const [drafts, total] = await Promise.all([draftsPromise, totalPromise]);

  const pagination = { 
    page: Number(page), 
    limit: Number(limit), 
    total,
    totalPages: Math.ceil(total / limit),
  };

  return { drafts, pagination };
};

const publishPost = async (postId, userId) => 
{
  const post = await Post.findOne({ _id: postId });

  if (!post) return null;

  if (post.userId.toString() !== userId.toString())
    throw new APIError('You are not allowed to publish this post', 403);

  if (post.status !== 'draft')
    throw new APIError('Only draft posts can be published', 400);

  const publishedPost = await Post.findOneAndUpdate(
    { _id: postId },
    { status: 'published', published: true, publishedAt: new Date() },
    { new: true }
  ).populate('userId', 'name email profilePicture');

  return publishedPost;
};

const schedulePost = async (postId, userId, scheduledTime) => 
{
  const post = await Post.findOne({ _id: postId });

  if (!post) return null;

  if (post.userId.toString() !== userId.toString())
    throw new APIError('You are not allowed to schedule this post', 403);

  if (post.status !== 'draft' && post.status !== 'scheduled')
    throw new APIError('Only draft or scheduled posts can be scheduled', 400);

  const scheduledDate = new Date(scheduledTime);
  if (scheduledDate <= new Date())
    throw new APIError('Scheduled time must be in the future', 400);

  const scheduledPost = await Post.findOneAndUpdate(
    { _id: postId },
    { status: 'scheduled', publishedAt: scheduledDate },
    { new: true }
  ).populate('userId', 'name email profilePicture');

  return scheduledPost;
};

module.exports = { createPost, getAllPosts, getPostById, updatePost, deletePost, addPostImages, removePostImage, incrementView, searchPosts, getDrafts, publishPost, schedulePost };