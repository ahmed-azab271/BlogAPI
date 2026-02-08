const Joi = require('joi');

const updatePostBody = Joi.object(
{
  title: Joi.string().min(1).max(200).optional(),
  content: Joi.string().min(1).optional(),
  author: Joi.string().min(1).optional(),
  tags: Joi.array().items(Joi.string()).optional(),
  published: Joi.boolean().optional(),
}).min(1);

const updatePostSchema = {
  body: updatePostBody
};

module.exports = updatePostSchema;
