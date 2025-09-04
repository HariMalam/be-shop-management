const express = require('express');
const connectDB = require('./config/db');
const cors = require('cors');
const { config } = require('./config/config');
const routes = require('./src/routes');
const swaggerUi = require("swagger-ui-express");
const swaggerFile = require("./swagger.json");

const app = express();

// setup CORS
app.use(cors({
    origin: "http://localhost:5173",
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Middleware to parse JSON
app.use(express.json());

// Connect DB
connectDB();

// Swagger setup
app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerFile));

// routes
app.use('/api', routes);

// Start the server
app.listen(config.PORT, () => {
    console.log(`🚀 Server running on port ${config.PORT}`);
    console.log(`📚 Swagger docs available at http://localhost:${config.PORT}/api/docs`);
    console.log('🔄 To update Swagger docs with latest changes run: npm run swagger-autogen')
    console.log('💾 To seed dummy data run: npm run seed');
});
