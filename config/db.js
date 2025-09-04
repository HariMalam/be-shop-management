const mongoose = require("mongoose");
const { config } = require("./config");

const connectDB = async () => {
  try {
    mongoose
      .connect(process.env.MONGO_URI)
      .then(() => console.log("✅ MongoDB Connected Successfully"))
      .catch((err) => console.error("❌ MongoDB Connection Error:", err));
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
