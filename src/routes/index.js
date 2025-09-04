const { verifyAuthMiddleware } = require("../middlewares/authMiddleware");

const router = require("express").Router();

router.use("/auth", require("./authRoutes"));
router.use("/shop", verifyAuthMiddleware, require("./shopRoutes"));
router.use("/product", verifyAuthMiddleware, require("./productRoutes"));
router.use("/user", verifyAuthMiddleware, require("./userRoutes"));

module.exports = router;
