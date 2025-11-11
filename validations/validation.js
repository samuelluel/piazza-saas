const Joi = require('joi');

// Validation for registering a new user
const registerValidation = (data) => {
  const schema = Joi.object({
    username: Joi.string().min(3).max(256).required(),
    email: Joi.string().min(6).max(256).required().email(),
    password: Joi.string().min(6).max(1024).required()
  });
  return schema.validate(data);
};

// Validation for login
const loginValidation = (data) => {
  const schema = Joi.object({
    email: Joi.string().min(6).max(256).required().email(),
    password: Joi.string().min(6).max(1024).required()
  });
  return schema.validate(data);
};

const createPostValidation = (data) => {
  const schema = Joi.object({
    ownerName: Joi.string().min(3).max(100).required(),
    title: Joi.string().min(3).max(256).required(),
    body: Joi.string().min(1).required(),
    topics: Joi.array().items(Joi.string()),
    expiresAt: Joi.date().required()
  });
  return schema.validate(data);
};

module.exports = {
  registerValidation,
  loginValidation,
  createPostValidation
};