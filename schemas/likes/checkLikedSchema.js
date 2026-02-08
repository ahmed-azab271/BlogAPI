const Joi = require('joi');

const checkLikedQuery = Joi.object(
{
  targetType: Joi.string().valid('Post', 'Comment').required(),
  targetId: Joi.string().hex().length(24).required()
}).required();

const checkLikedSchema = {
  query: checkLikedQuery
};

module.exports = checkLikedSchema;
