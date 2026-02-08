const Joi = require('joi');

const getCommentsQuery = Joi.object(
{
  page: Joi.number().min(1).optional(),
  limit: Joi.number().min(1).max(100).optional(),
  postId: Joi.string().hex().length(24).optional()
}).optional();

const getCommentsSchema = {
  query: getCommentsQuery
};

module.exports = getCommentsSchema;
