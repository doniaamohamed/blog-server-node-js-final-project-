const getCommentsByPostSchema = {
  params: Joi.object({
    postId: objectIdSchema.required().messages({
      'any.required': 'Post ID is required',
    }),
  }),
  query: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    includeReplies: Joi.boolean().default(false), // ✅ هل نجيب الـ nested comments
    maxDepth: Joi.number().integer().min(1).max(3).default(2), // ✅ max nesting level
  }),
};