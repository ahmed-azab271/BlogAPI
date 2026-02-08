const Joi = require('joi');

const createPostBody = Joi.object(
{
  title: Joi.string().min(1).max(200).required(),
  content: Joi.string().min(1).required(),
  author: Joi.string().min(1).required(),
  tags: Joi.array().items(Joi.string()).optional(),
  published: Joi.boolean().optional()
}).required();

const createPostSchema = {
  body: createPostBody
};

module.exports = createPostSchema;
