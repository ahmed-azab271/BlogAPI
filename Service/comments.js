const Comment = require('../Model/comments');
const Post = require('../Model/post');
const User = require('../Model/user');
const APIError = require('../helpers/APIError');
const emailService = require('./email');
const notificationService = require('./notifications');



const createComment = async (commentData, userId) => 
{
  const { content, postId, parentCommentId } = commentData;

  const post = await Post.findById(postId);

  if (!post) 
    throw new APIError('Post not found', 404);

  if (parentCommentId) 
  {
    const parentComment = await Comment.findById(parentCommentId);

    if (!parentComment) 
      throw new APIError('Parent comment not found', 404);
  
    if (parentComment.postId.toString() !== postId) 
      throw new APIError('Parent comment does not belong to this post', 400);
    
    if (parentComment.parentCommentId) 
      throw new APIError('Maximum reply depth exceeded', 400);
  }

  const comment = await Comment.create({content, postId, userId,
    parentCommentId: parentCommentId || null
  });

  const commenter = await User.findById(userId, 'name email');
  const postWithAuthor = await Post.findById(postId).populate('userId', 'name email');

  if (parentCommentId) 
  {
    const parentComment = await Comment.findById(parentCommentId);
    const commentAuthor = await User.findById(parentComment.userId, 'name email');
    if (commentAuthor && commenter && commentAuthor._id.toString() !== commenter._id.toString()) {
      emailService.sendReplyNotification(commentAuthor, commenter, parentComment, comment).catch((err) => console.error('Reply notification email failed:', err.message));

      notificationService.createNotification({
        userId: parentComment.userId,
        type: 'reply',
        relatedUserId: userId,
        relatedPostId: postId,
        relatedCommentId: comment._id
      }).catch((err) => console.error('Reply notification creation failed:', err.message));
    }
  } 
  else 
  {
    if (postWithAuthor && postWithAuthor.userId && commenter && postWithAuthor.userId._id.toString() !== commenter._id.toString()) {
      emailService.sendCommentNotification(postWithAuthor.userId, commenter, post, comment).catch((err) => console.error('Comment notification email failed:', err.message));

      notificationService.createNotification({
        userId: postWithAuthor.userId._id,
        type: 'comment',
        relatedUserId: userId,
        relatedPostId: postId,
        relatedCommentId: comment._id
      }).catch((err) => console.error('Comment notification creation failed:', err.message));
    }
  }

  return comment;
};

const getAllComments = async (query, userId) => 
{
  let { page = 1, limit = 10, postId } = query;
  page = Number(page);
  limit = Number(limit);

  const filter = {};
  if (postId) 
    filter.postId = postId;

  const commentsPromise = Comment.find(filter).populate('userId', 'name email').populate('postId', 'title')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  const totalPromise = Comment.countDocuments(filter);
  const [comments, total] = await Promise.all([commentsPromise, totalPromise]);

  const commentsWithOwnerFlag = comments.map((comment) => 
  {
    const commentObj = comment.toObject();
    commentObj.isOwner = userId && commentObj.userId && commentObj.userId._id.toString() === userId.toString();

    return commentObj;
  });

  const pagination = {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };

  return { comments: commentsWithOwnerFlag, pagination };
};

const getCommentById = async (id, userId) => 
{
  const comment = await Comment.findById(id).populate('userId', 'name email').populate('postId', 'title');

  if (!comment) 
    return null;

  const commentObj = comment.toObject();
  commentObj.isOwner = userId && commentObj.userId && commentObj.userId._id.toString() === userId.toString();

  return commentObj;
};

const updateCommentById = async (id, commentData, userId) => 
{
  const comment = await Comment.findById(id);

  if (!comment) 
    return null;
  

  if (comment.userId.toString() !== userId.toString()) 
    throw new APIError('You are not allowed to update this comment', 403);

  comment.content = commentData.content || comment.content;
  comment.isEdited = true;
  comment.editedAt = new Date();
  await comment.save();

  return comment;
};

const deleteCommentById = async (id, userId) => 
{
  const comment = await Comment.findById(id).populate('postId');

  if (!comment) 
    return null;

  const isCommentAuthor = comment.userId.toString() === userId.toString();
  const isPostAuthor = comment.postId && comment.postId.userId && comment.postId.userId.toString() === userId.toString();

  if (!isCommentAuthor && !isPostAuthor) 
    throw new APIError('You are not allowed to delete this comment', 403);

  const deletedComment = await Comment.findByIdAndDelete(id);

  return deletedComment;
};

const getCommentsByPost = async (postId, userId) => 
{
  const post = await Post.findById(postId);

  if (!post) 
    throw new APIError('Post not found', 404);

  const comments = await Comment.find({ postId }).populate('userId', 'name email').sort({ createdAt: 1 });

  const commentsWithOwnerFlag = comments.map((comment) => 
  {
    const commentObj = comment.toObject();
    commentObj.isOwner =
      userId && commentObj.userId && commentObj.userId._id.toString() === userId.toString();
    return commentObj;
  });

  return commentsWithOwnerFlag;
};

module.exports = { createComment, getAllComments, getCommentById, updateCommentById, deleteCommentById, getCommentsByPost };
