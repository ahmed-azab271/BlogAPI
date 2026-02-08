const Joi = require('joi');

const getAllUsersQuery = Joi.object(
{   
    page: Joi.number().min(1).default(1),
    limit: Joi.number().min(1).max(100).default(10)
});

const getAllUsersSchema = {
    query: getAllUsersQuery
};

module.exports = getAllUsersSchema;