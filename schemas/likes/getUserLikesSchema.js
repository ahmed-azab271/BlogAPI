const Joi = require('joi');

const getUserLikesParams = Joi.object(
{
  userId: Joi.string().hex().length(24).required(),
}).required();

const getUserLikesQuery = Joi.object(
{
  page: Joi.number().min(1).optional(),
  limit: Joi.number().min(1).max(100).optional()
}).optional();

const getUserLikesSchema = {
  params: getUserLikesParams,
  query: getUserLikesQuery
};

module.exports = getUserLikesSchema;
