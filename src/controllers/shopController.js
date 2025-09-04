const { Product, Shop } = require("../models");
const mongoose = require("mongoose");
const { validations } = require("../../common");
const { message } = require("../../common");

// Create a new shop
const createShop = async (req, res) => {
  try {
    // validate request body
    const { error, value } = validations.validate(
      validations.createShopSchema,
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
    const { shopName, location } = value;
    const loggedInUser = req.user;

    const shop = await Shop.create({
      shopName,
      location,
      userId: loggedInUser.id,
      createdBy: loggedInUser.id,
    });

    // Respond with success message and shop details
    res.status(201).json({
      message: message.SHOP.CREATED_SUCCESS,
      data: {
        shop,
      },
    });
  } catch (error) {
    console.error("Create shop error:", error);
    res.status(500).json({ message: message.COMMON.INTERNAL_SERVER_ERROR });
  }
};

// Get all shops (excluding deleted ones)
const getAllShops = async (req, res) => {
  try {
    const { error, value } = validations.validate(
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

    const { page, limit, order } = value;

    // Fetch total count (not deleted)
    const filter = { isDeleted: false };
    const total = await Shop.countDocuments(filter);

    // Fetch paginated shops
    const shops = await Shop.find(filter)
      .sort({ createdAt: order === "asc" ? 1 : -1 })
      .skip((page - 1) * limit)
      .populate("userId", "name email")
      .populate("createdBy", "name email")
      .populate("updatedBy", "name email")
      .limit(limit);

    // Respond with shops list
    res.status(200).json({
      message: message.SHOP.RETRIEVED_SUCCESS,
      data: {
        shops,
        total,
      },
    });
  } catch (error) {
    console.error("Get all shops error:", error);
    res.status(500).json({ message: message.COMMON.INTERNAL_SERVER_ERROR });
  }
};

// Get shop by ID
const getShopById = async (req, res) => {
  try {
    const { id } = req.params;
    if (validations.objectId.validate(id).error) {
      return res.status(400).json({ message: message.COMMON.INVALID_ID });
    }

    // Fetch shop by ID
    const shop = await Shop.findOne({ _id: id, isDeleted: false })
      .populate("userId", "name email")
      .populate("createdBy", "name email")
      .populate("updatedBy", "name email");

    if (!shop) {
      return res.status(404).json({ message: message.SHOP.NOT_FOUND });
    }

    res.status(200).json({
      message: message.SHOP.RETRIEVED_SUCCESS,
      shop,
    });
  } catch (error) {
    console.error("Get shop by ID error:", error);
    res.status(500).json({ message: message.COMMON.INTERNAL_SERVER_ERROR });
  }
};

// Update shop
const updateShop = async (req, res) => {
  try {
    const { id } = req.params;
    if (validations.objectId.validate(id).error) {
      return res.status(400).json({ message: message.COMMON.INVALID_ID });
    }

    // validate request body
    const { error, value } = validations.validate(
      validations.updateShopSchema,
      req.body
    );

    // Handle validation errors
    if (error) {
      return res.status(400).json({
        message: message.COMMON.INVALID_INPUT,
        errors: error.details.map((d) => d.message),
      });
    }

    const loggedInUser = req.user;

    // Find shop by ID
    const shop = await Shop.findOne({ _id: id, isDeleted: false });
    if (!shop) {
      return res.status(404).json({ message: "Shop not found" });
    }

    // Update shop fields
    Object.keys(value).forEach((key) => {
      if (value[key] !== undefined) {
        shop[key] = value[key];
      }
    });
    shop.updatedBy = loggedInUser.id;
    shop.updatedAt = Date.now();

    // Save updated shop
    await shop.save();

    // Respond with success message and updated shop details
    res.status(200).json({
      message: message.SHOP.UPDATED_SUCCESS,
      data: { shop },
    });
  } catch (error) {
    console.error("Update shop error:", error);
    res.status(500).json({ message: message.COMMON.INTERNAL_SERVER_ERROR });
  }
};

// Soft delete shop
const deleteShop = async (req, res) => {
  try {
    const { id } = req.params;
    if (validations.objectId.validate(id).error) {
      return res.status(400).json({ message: message.COMMON.INVALID_ID });
    }
    const loggedInUser = req.user;

    // find shop by ID
    const shop = await Shop.findOne({ _id: id, isDeleted: false });

    if (!shop) {
      return res.status(404).json({ message: message.SHOP.NOT_FOUND });
    }

    // Soft delete
    shop.isDeleted = true;
    shop.deletedAt = Date.now();
    shop.deletedBy = loggedInUser?.id;

    // Update all products in this shop
    await Product.updateMany(
      {
        shopId: id,
        isDeleted: false,
      },
      {
        $set: {
          isDeleted: true,
          deletedBy: loggedInUser?.id,
          deletedAt: new Date(),
          updatedAt: new Date(),
        },
      }
    );

    // Save shop
    await shop.save();

    // Respond with success message
    res.status(200).json({
      message: message.SHOP.DELETED_SUCCESS,
      data: {},
    });
  } catch (error) {
    console.error("Delete shop error:", error);
    res.status(500).json({ message: message.COMMON.INTERNAL_SERVER_ERROR });
  }
};

// Get all shops with their products
const getAllShopsWithProducts = async (req, res) => {
  try {
    const { error, value } = validations.validate(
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

    // Extract pagination params
    const { page, limit, order } = value;

    // Fetch shops (not deleted)
    const filter = { isDeleted: false };
    const total = await Shop.countDocuments(filter);
    const shops = await Shop.find(filter)
      .populate("userId", "name email")
      .populate("createdBy", "name email")
      .populate("updatedBy", "name email")
      .sort({ createdAt: order === "asc" ? 1 : -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    // Get products for each shop
    const shopsWithProducts = await Promise.all(
      shops.map(async (shop) => {
        const products = await Product.find({
          shopId: shop._id,
          isDeleted: false,
        })
          .populate("createdBy", "name email")
          .populate("updatedBy", "name email")
          .sort({ createdAt: -1 });

        return {
          ...shop.toObject(),
          products: products,
        };
      })
    );

    res.status(200).json({
      message: "Shops with products retrieved successfully",
      data: {
        shops: shopsWithProducts,
        total,
      },
    });
  } catch (error) {
    console.error("Get shops with products error:", error);
    res.status(500).json({ message: message.COMMON.INTERNAL_SERVER_ERROR });
  }
};

module.exports = {
  createShop,
  getAllShops,
  getShopById,
  updateShop,
  deleteShop,
  getAllShopsWithProducts,
};
