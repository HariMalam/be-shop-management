const swaggerAutogen = require("swagger-autogen")();

const doc = {
  info: {
    title: "My Express API",
    description: "Auto-generated API documentation",
    version: "1.0.0",
  },
  servers: [
    {
      url: "http://localhost:5000", 
    },
  ],
};

const outputFile = "../swagger.json";
const routes = ["./server.js"];

swaggerAutogen(outputFile, routes, doc);
