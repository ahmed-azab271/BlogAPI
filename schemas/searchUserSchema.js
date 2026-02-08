const Joi = require('joi');

const searchUserQuery = Joi.object(
{
  q: Joi.string().required().min(1).max(500),
  page: Joi.number().min(1).optional(),
  limit: Joi.number().min(1).max(100).optional()
}).required();

const searchUserSchema = {
  query: searchUserQuery
};

module.exports = searchUserSchema;
