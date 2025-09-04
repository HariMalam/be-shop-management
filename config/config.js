// Install first: npm i envalid dotenv
const dotenv = require('dotenv');
dotenv.config({ path: './.env' });

const { cleanEnv, str, port } = require('envalid');

const config = cleanEnv(process.env, {
    NODE_ENV: str({ default: 'development', choices: ['development', 'test', 'production'] }),
    PORT: port(),
    MONGO_URI: str(),
    JWT_SECRET: str(),
});

module.exports = { config };
