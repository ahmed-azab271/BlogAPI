const Joi = require('joi');

const toggleLikeBody = Joi.object(
{
  targetType: Joi.string().valid('Post', 'Comment').required(),
  targetId: Joi.string().hex().length(24).required()
}).required();

const toggleLikeSchema = {
  body: toggleLikeBody
};

module.exports = toggleLikeSchema;
