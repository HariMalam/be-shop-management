const { userController } = require("../controllers");
const Router = require("express").Router();

Router.get("/me", userController.handleGetMe);

module.exports = Router;
