const Joi = require('joi');

const getLikesCountQuery = Joi.object(
{
  targetType: Joi.string().valid('Post', 'Comment').required(),
  targetId: Joi.string().hex().length(24).required()
}).required();

const getLikesCountSchema = {
  query: getLikesCountQuery
};

module.exports = getLikesCountSchema;
