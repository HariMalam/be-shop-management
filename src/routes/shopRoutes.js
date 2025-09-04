const router = require("express").Router();
const {
    createShop,
    getAllShops,
    getShopById,
    updateShop,
    deleteShop,
    getAllShopsWithProducts
} = require("../controllers/shopController");

router.post("/", createShop);
router.get("/", getAllShops);
router.get("/with-products", getAllShopsWithProducts);
router.get("/:id", getShopById);
router.put("/:id", updateShop);
router.delete("/:id", deleteShop);

module.exports = router;