const Joi = require('joi');

const getCommentsByPostParams = Joi.object(
{
  postId: Joi.string().hex().length(24).required()
}).required();

const getCommentsByPostSchema = {
  params: getCommentsByPostParams,
};

module.exports = getCommentsByPostSchema;
