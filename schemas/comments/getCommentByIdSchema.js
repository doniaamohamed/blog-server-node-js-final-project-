const getCommentByIdSchema = {
  params: Joi.object({
    id: objectIdSchema.required().messages({
      'any.required': 'Comment ID is required',
    }),
  }),
};