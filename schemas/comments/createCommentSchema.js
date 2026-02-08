const Joi = require('joi');

const createCommentBody = Joi.object(
{
  content: Joi.string().min(1).max(1000).required(),
  postId: Joi.string().hex().length(24).required(),
  parentCommentId: Joi.string().hex().length(24).allow(null).optional()
}).required();

const createCommentSchema = {
  body: createCommentBody
};

module.exports = createCommentSchema;
