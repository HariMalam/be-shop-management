const { User } = require("../models");
const { jwt } = require("../utils");

const verifyAuthMiddleware = async (req, res, next) => {
    const barearToken = req.headers.Authorization || req.headers.authorization;
    if (!barearToken) {
        return res.status(401).json({ message: "Unauthorized" });
    }
    const token = barearToken.split(" ")[1];
    if (!token) {
        return res.status(401).json({ message: "Unauthorized" });
    }
    try {
        const decoded = jwt.verifyToken(token);
        const user = await User.findById(decoded.id);
        req.user = user;
        next();
    } catch (error) {
        return res.status(401).json({ message: "Unauthorized" });
    }
};

module.exports = { verifyAuthMiddleware };
