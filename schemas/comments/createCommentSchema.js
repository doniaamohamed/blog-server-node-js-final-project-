
const Joi = require('joi');

const createCommentSchema = {
  body: Joi.object({
    content: Joi.string().min(1).max(1000).required(),
    postId: Joi.string().required(),
    parentCommentId: Joi.string().optional(),
  }),
};

module.exports = { createCommentSchema };
