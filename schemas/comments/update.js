const updateCommentByIdSchema = {
  params: Joi.object({
    id: objectIdSchema.required().messages({
      'any.required': 'Comment ID is required',
    }),
  }),
  body: Joi.object({
    content: Joi.string()
      .min(1)
      .max(1000)
      .trim()
      .required()
      .messages({
        'string.empty': 'Comment content is required',
        'string.min': 'Comment must be at least 1 character',
        'string.max': 'Comment cannot exceed 1000 characters',
      }),
  }),
};