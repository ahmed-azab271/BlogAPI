const Joi = require('joi');

const searchPostQuery = Joi.object(
{
  q: Joi.string().required().min(1).max(500),
  page: Joi.number().min(1).optional(),
  limit: Joi.number().min(1).max(100).optional(),
  tags: Joi.string().optional(),
  startDate: Joi.date().optional(),
  endDate: Joi.date().optional(),
}).required();

const searchPostSchema = {
  query: searchPostQuery
};

module.exports = searchPostSchema;
