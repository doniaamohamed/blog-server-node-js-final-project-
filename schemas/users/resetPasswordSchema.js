const Joi = require('joi');

const resetPasswordBody = Joi.object({
    token: Joi.string().required(),
    newPassword: Joi.string().min(8).max(30).required(),
    repeatPassword: Joi.ref('newPassword'),
}).required();

const resetPasswordSchema = {
    body: resetPasswordBody,
}

module.exports = resetPasswordSchema;