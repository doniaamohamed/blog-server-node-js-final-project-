const getAllCommentsSchema = {
  query: Joi.object({
    postId: objectIdSchema.required().messages({
      'any.required': 'Post ID is required',
    }),
    page: Joi.number().integer().min(1).default(1).messages({
      'number.base': 'Page must be a number',
      'number.min': 'Page must be at least 1',
    }),
    limit: Joi.number().integer().min(1).max(100).default(10).messages({
      'number.base': 'Limit must be a number',
      'number.min': 'Limit must be at least 1',
      'number.max': 'Limit cannot exceed 100',
    }),
    parentCommentId: objectIdSchema.optional().allow(null, ''),
    sortBy: Joi.string()
      .valid('createdAt', 'likesCount', 'updatedAt')
      .default('createdAt'),
    order: Joi.string().valid('asc', 'desc').default('desc'),
  }),
};
