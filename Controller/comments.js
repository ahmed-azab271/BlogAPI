const commentService = require('../Service/comments');
const APIError = require('../helpers/APIError');

const createComment = async (req, res, next) => 
{
  try 
  {
    const userId = req.user.userId;
    const comment = await commentService.createComment(req.body, userId);
    res.status(201).json({ message: 'Comment created successfully', data: comment });
  } 
  catch (error) 
  {
    next(error);
  }
};

const getAllComments = async (req, res, next) => 
{
  try 
  {
    const userId = req.user ? req.user.userId : null;
    const { comments, pagination } = await commentService.getAllComments(req.query, userId);
    res.status(200).json({ message: 'Comments fetched successfully', data: comments, pagination });
  } 
  catch (error) 
  {
    next(error);
  }
};

const getCommentById = async (req, res, next) => 
{
  try 
  {
    const userId = req.user ? req.user.userId : null;
    const comment = await commentService.getCommentById(req.params.id, userId);
    if (!comment) 
      throw new APIError('Comment not found', 404);
    
    res.status(200).json({ message: 'Comment fetched successfully', data: comment });
  }
  catch (error) 
  {
    next(error);
  }
};

const updateComment = async (req, res, next) => 
{
  try 
  {
    const userId = req.user.userId;
    const updatedComment = await commentService.updateCommentById( req.params.id, req.body, userId );

    if (!updatedComment) 
      throw new APIError('Comment not found', 404);
    
    res.status(200).json({ message: 'Comment updated successfully', data: updatedComment });
  } 
  catch (error) 
  {
    next(error);
  }
};

const deleteComment = async (req, res, next) => 
{
  try 
  {
    const userId = req.user.userId;
    const deletedComment = await commentService.deleteCommentById(req.params.id, userId);

    if (!deletedComment) 
      throw new APIError('Comment not found', 404);

    res.status(200).json({ message: 'Comment deleted successfully' });
  } 
  catch (error) 
  {
    next(error);
  }
};

const getCommentsByPost = async (req, res, next) => 
{
  try 
  {
    const postId = req.params.postId;
    const userId = req.user ? req.user.userId : null;
    
    const comments = await commentService.getCommentsByPost(postId, userId);

    res.status(200).json({ message: 'Comments fetched successfully',data: comments });
  } 
  catch (error)
  {
    next(error);
  }
};

module.exports = { createComment, getAllComments, getCommentById, updateComment, deleteComment, getCommentsByPost};
