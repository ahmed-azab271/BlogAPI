const postServices = require("../Service/post")
const APIError = require("../helpers/APIError")



const createPost = async (req, res, next) => 
{
    try 
    {
        const post = await postServices.createPost(req.body, req.user.userId);
        res.status(201).json({ message: "Post Created Successfully", data: post });
    } 
    catch (error) 
    {
        next(error);
    }
}

const getAllPosts = async (req, res, next) =>
{
    try 
    {
        const { posts, pagination } = await postServices.getAllPosts(req.query, req.user.userId);
        res.status(200).json({ message: 'Posts fetched successfully', data: posts, pagination });
    } 
    catch (error) 
    {
        next(error);
    }
}

const getPostById = async (req, res, next) => 
{
    try 
    {
        const post = await postServices.getPostById(req.params.id, req.user.userId);
        if (!post) throw new APIError("Post not found", 404);

        res.status(200).json({ message: "Post fetched successfully", data: post });
    } 
    catch (error) 
    {
        next(error);
    }
}

const updatedPostbyId = async (req, res, next) => 
{
    try 
    {
        const updatedPost = await postServices.updatePost(req.params.id, req.body, req.user.userId); 
        if (!updatedPost) throw new APIError("Post not found", 404);

        res.status(200).json({ message: "Post updated successfully", data: updatedPost });
    } 
    catch (error) 
    {
        next(error);
    }
}

const deletePostById = async (req, res, next) =>
{
    try 
    {
        const deletedpost = await postServices.deletePost(req.params.id, req.user.userId);
        if (!deletedpost) throw new APIError("Post not found", 404);

        res.status(200).json({ message: "Post deleted successfully" });
    } 
    catch (error) 
    {
        next(error);
    }
}


const uploadPostImages = async (req, res, next) => 
{
  try 
  {
    if (!req.files || req.files.length === 0) throw new APIError('No files uploaded', 400);

    const imageKitService = require('../Service/imageKit');
    const postService = require('../Service/post');
    const postId = req.params.id;
    const userId = req.user.userId;
    const urls = [];

    for (const file of req.files) 
    {
      const ext = file.originalname.split('.').pop() || 'jpg';
      const fileName = `post-${postId}-${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
      const result = await imageKitService.uploadImage(file.buffer, 'posts', fileName);
      urls.push(result.url);
    }
    const post = await postService.addPostImages(postId, urls, userId);

    if (!post) throw new APIError('Post not found', 404);

    res.status(200).json({ message: 'Images uploaded', data: post });
  } 
  catch (error) 
  {
    next(error);
  }
};

const deletePostImage = async (req, res, next) => 
{
  try 
  {
    const postService = require('../Service/post');
    const post = await postService.removePostImage(req.params.id, req.params.imageId, req.user.userId);
    
    if (!post) throw new APIError('Post or image not found', 404);

    res.status(200).json({ message: 'Image removed', data: post });
  } 
  catch (error) 
  {
    next(error);
  }
};

const incrementPostView = async (req, res, next) => 
{
  try 
  {
    const postService = require('../Service/post');
    const post = await postService.incrementView(req.params.id);

    if (!post) throw new APIError('Post not found', 404);

    res.status(200).json({ message: 'View counted', data: { views: post.views } });
  } 
  catch (error) 
  {
    next(error);
  }
};

const searchPosts = async (req, res, next) => 
{
  try 
  {
    const { posts, pagination } = await postServices.searchPosts(req.query, {}, req.user.userId);
    res.status(200).json({ message: 'Posts found', data: posts, pagination });
  } 
  catch (error) 
  {
    next(error);
  }
};

const getDrafts = async (req, res, next) => 
{
  try 
  {
    const { drafts, pagination } = await postServices.getDrafts(req.user.userId, req.query);
    res.status(200).json({ message: 'Drafts fetched successfully', data: drafts, pagination });
  } 
  catch (error) 
  {
    next(error);
  }
};

const publishPost = async (req, res, next) => 
{
  try 
  {
    const post = await postServices.publishPost(req.params.id, req.user.userId);
    
    if (!post) throw new APIError('Post not found', 404);

    res.status(200).json({ message: 'Post published successfully', data: post });
  } 
  catch (error) 
  {
    next(error);
  }
};

const schedulePost = async (req, res, next) => 
{
  try 
  {
    const { publishAt } = req.body;
    if (!publishAt) throw new APIError('publishAt field is required', 400);
   
    const post = await postServices.schedulePost(req.params.id, req.user.userId, publishAt);
    if (!post) throw new APIError('Post not found', 404);

    res.status(200).json({ message: 'Post scheduled successfully', data: post });
  }
  catch (error) 
  {
    next(error);
  }
};

module.exports = { createPost, getPostById, getAllPosts, updatedPostbyId, deletePostById, uploadPostImages, deletePostImage, incrementPostView, searchPosts, getDrafts, publishPost, schedulePost };



