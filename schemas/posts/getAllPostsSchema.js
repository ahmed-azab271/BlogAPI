const Joi = require('joi');

const getAllPostsQuery = Joi.object(
{
  page: Joi.number().min(1).optional(),
  limit: Joi.number().min(1).max(100).optional()
}).optional();

const getAllPostsSchema = {
  query: getAllPostsQuery,
};

module.exports = getAllPostsSchema;
