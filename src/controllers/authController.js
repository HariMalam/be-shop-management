const { message } = require("../../common");
const { User } = require("../models");
const { jwt } = require("../utils");
const { userRegisterSchema, validate, userLoginSchema } = require("../../common/validations");
const bcrypt = require("bcrypt");
const register = async (req, res) => {
  try {
    // Validate input
    const { error, value } = validate(userRegisterSchema, req.body);

    // Handle validation errors
    if (error) {
    return res.status(400).json({
        message: message.COMMON.INVALID_INPUT,
        errors: error.details.map((d) => d.message),
      });
    }

    // extract validated data
    const { name, email, password } = value;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
        return res
          .status(400)
          .json({ message: message.USER.ALREADY_EXISTS });
    }

    // Create new user
    const newUser = await User.create({ name, email, password });

    // Generate JWT token
    const token = jwt.generateToken({ id: newUser._id });

    // Respond with success message and token
      res.status(201).json({
      message: message.USER.REGISTER_SUCCESS,
      data: {
        token,
      },
    });
  } catch (error) {
    console.error(error);
      res
        .status(500)
        .json({ message: message.COMMON.INTERNAL_SERVER_ERROR });
  }
};

const login = async (req, res) => {
  try {
    // Validate input
    const { error, value } = validate(
      userLoginSchema,
      req.body
    );

    // Handle validation errors
    if (error) {
    return res.status(400).json({
        message: message.COMMON.INVALID_INPUT,
        errors: error.details.map((d) => d.message),
      });
    }

    // extract validated data
    const { email, password } = value;

    // Check if user exists
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: message.AUTH.INVALID_CREDENTIALS });
    }

    // Validate password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: message.AUTH.INVALID_CREDENTIALS });
    }

    // Generate JWT token
    const token = jwt.generateToken({ id: user._id });

    // Respond with success message and token
    res.status(200).json({
      message: message.AUTH.LOGIN_SUCCESS,
      data: {
        token,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: message.COMMON.INTERNAL_SERVER_ERROR });
  }
};

module.exports = {
  register,
  login,
};
