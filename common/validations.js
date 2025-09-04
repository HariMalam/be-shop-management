const joi = require("joi");
const objectId = joi.string().pattern(/^[0-9a-fA-F]{24}$/);

const userRegisterSchema = joi.object({
  name: joi.string().trim().min(2).max(100).required(),
  email: joi.string().trim().lowercase().email().required(),
  password: joi.string().min(6).max(128).required(),
});

const userLoginSchema = joi.object({
  email: joi.string().trim().lowercase().email().required(),
  password: joi.string().min(6).max(128).required(),
});

const productCreateSchema = joi.object({
  productName: joi.string().trim().min(2).max(150).required(),
  price: joi.number().positive().precision(2).required(),
  description: joi.string().trim().allow('').max(1000),
  quantity: joi.number().integer().min(0).required(),
  shopId: objectId.required(),
});

const productUpdateSchema = joi.object({
  productName: joi.string().trim().min(2).max(150),
  price: joi.number().positive().precision(2),
  description: joi.string().trim().allow('').max(1000),
  quantity: joi.number().integer().min(0),
  shopId: objectId,
}).min(1); // At least one field must be provided for update

const createShopSchema = joi.object({
  shopName: joi.string().trim().min(2).max(150).required(),
  location: joi.string().trim().max(255).required(),
});

const paginationSchema = joi.object({
  page: joi.number().integer().min(1).default(1),
  limit: joi.number().integer().min(1).max(100),
  order: joi.string().valid('asc', 'desc').default('desc'),
});

const updateShopSchema = joi.object({
  shopName: joi.string().trim().min(2).max(150),
  location: joi.string().trim().max(255),
}).min(1); // At least one field must be provided for update

const validate = (schema, data) => {
  return schema.validate(data, { abortEarly: false });
};

module.exports = {
  userRegisterSchema,
  userLoginSchema,
  productCreateSchema,
  productUpdateSchema,
  createShopSchema,
  updateShopSchema,
  paginationSchema,
  objectId,
  validate,
};