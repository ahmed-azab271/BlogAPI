const Joi = require('joi');

const getCommentsByPostParams = Joi.object(
{
  postId: Joi.string().hex().length(24).required()
}).required();

const getCommentsByPostQuery = Joi.object(
{
  page: Joi.number().min(1).optional(),
  limit: Joi.number().min(1).max(100).optional()
}).optional();

const getCommentsByPostSchema = {
  params: getCommentsByPostParams,
  query: getCommentsByPostQuery
};

module.exports = getCommentsByPostSchema;
