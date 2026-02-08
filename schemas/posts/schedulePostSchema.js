const Joi = require('joi');

const schedulePostBody = Joi.object({
  publishAt: Joi.date().required().greater('now').messages({
    'date.greater': 'publishAt must be a future date'
  })
}).required();

const schedulePostSchema = {
  body: schedulePostBody
};

module.exports = schedulePostSchema;
