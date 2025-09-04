const { Product } = require("../models");
const { validations, message } = require("../../common");

const createProduct = async (req, res) => {
  try {
    // Validate request body
    const { error, value } = validations.validate(
      validations.productCreateSchema,
      req.body
    );

    // Handle validation errors
    if (error) {
  return res.status(400).json({
        message: message.COMMON.INVALID_INPUT,
        errors: error.details.map((d) => d.message),
      });
    }

    // Extract validated data
    const { productName, price, description, quantity, shopId } = value;
    const loggedInUser = req.user;

    // Create new product
    const product = await Product.create({
      productName,
      price,
      description,
      quantity,
      shopId,
      createdBy: loggedInUser.id,
    });

    // Respond with success message and product details
  res.status(201).json({
      message: message.PRODUCT.CREATED_SUCCESS,
      data: {
        product,
      }
    });
  } catch (error) {
    console.error("Create product error:", error);
  res.status(500).json({ message: message.COMMON.INTERNAL_SERVER_ERROR });
  }
};

const getAllProducts = async (req, res) => {
  try {
    const {error, value} = validations.validate(
      validations.paginationSchema,
      req.query
    );

    // Handle validation errors
    if (error) {
  return res.status(400).json({
        message: message.COMMON.INVALID_INPUT,
        errors: error.details.map((d) => d.message),
      });
    }

    const {page, limit, order} = value;

    // Fetch total count (not deleted)
    const filter = { isDeleted: false };
    const total = await Product.countDocuments(filter);

    // Fetch paginated products
    const products = await Product.find(filter)
      .sort({ createdAt: order === 'asc' ? 1 : -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    // Respond with products list and totals
  res.status(200).json({
      message: message.PRODUCT.RETRIEVED_SUCCESS,
      data: {
        products,
        total,
      } 
    });
  } catch (error) {
    console.error("Get all products error:", error);
  res.status(500).json({ message: message.COMMON.INTERNAL_SERVER_ERROR });
  }
};

const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate ObjectId
    if(validations.validate(validations.objectId, id).error) {
  return res.status(400).json({ message: message.COMMON.INVALID_ID });
    }

    // check if product exists
    const product = await Product.findById(id);
    if (!product) {
  return res.status(404).json({ message: message.PRODUCT.NOT_FOUND });
    }

    // Respond with product details
  res.status(200).json({
      message: message.PRODUCT.RETRIEVED_SUCCESS,
      data: {
        product,
      },
    });
  } catch (error) {
    console.error("Get product by ID error:", error);
  res.status(500).json({ message: message.COMMON.INTERNAL_SERVER_ERROR });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate ObjectId
    if(validations.validate(validations.objectId, id).error) {
  return res.status(400).json({ message: message.COMMON.INVALID_ID });
    }

    // check if product exists
    const product = await Product.findById(id);
    if (!product) {
  return res.status(404).json({ message: message.PRODUCT.NOT_FOUND });
    }

    // Soft delete the product
    product.isDeleted = true;
    product.deletedAt = Date.now();
    product.deletedBy = req.user?.id;
    await product.save();

    // Respond with success message
  res.status(200).json({
      message: message.PRODUCT.DELETED_SUCCESS,
      data: {}
    });
  } catch (error) {
    console.error("Delete product error:", error);
  res.status(500).json({ message: message.COMMON.INTERNAL_SERVER_ERROR });
  }
};

const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate ObjectId
    if(validations.validate(validations.objectId, id).error) {
  return res.status(400).json({ message: message.COMMON.INVALID_ID });
    }

    // Validate request body
    const { error, value } = validations.validate(
      validations.productUpdateSchema,
      req.body
    );

    // Handle validation errors
    if (error) {
  return res.status(400).json({
        message: message.COMMON.INVALID_INPUT,
        errors: error.details.map((d) => d.message),
      });
    }

    // check if product exists
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: message.PRODUCT.NOT_FOUND });
    }
    
    // Update product fields
    Object.keys(value).forEach(key => {
      if (value[key] !== undefined) {
        product[key] = value[key];
      }
    });
    product.updatedBy = req.user?.id;
    product.updatedAt = Date.now();

    // Save updated product
    await product.save();

    // Respond with success message and updated product details
  res.status(200).json({
      message: message.PRODUCT.UPDATED_SUCCESS,
      data: { product },
    });
  } catch (error) {
    console.error("Update product error:", error);
  res.status(500).json({ message: message.COMMON.INTERNAL_SERVER_ERROR });
  }
};

module.exports = {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
};
