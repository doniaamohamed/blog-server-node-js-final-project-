const Joi = require('joi');

const changePasswordBody = Joi.object({
    currentPassword: Joi.string().min(8).max(30).required(),
    newPassword: Joi.string().min(8).max(30).required(),
    repeatPassword: Joi.ref('newPassword'),
}).required();

const changePasswordSchema = {
    body: changePasswordBody,
}

module.exports = changePasswordSchema;