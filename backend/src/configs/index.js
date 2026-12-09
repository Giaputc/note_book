const path = require('path');
const dotenv = require('dotenv');

// Step 4: Load env theo level (development / production / ...)
const env = process.env.NODE_ENV || 'development';
const envFile = `.env.${env}`;

// Load file theo môi trường trước, sau đó fallback .env nếu có
dotenv.config({ path: path.resolve(process.cwd(), envFile) });
dotenv.config();

const development = {
  app: {
    port: Number(process.env.PORT) || 3000,
    name: process.env.APP_NAME || 'shop-api-dev',
    env,
  },
  db: {
    uri: process.env.MONGO_URI || 'mongodb://notes:notes_password@127.0.0.1:27017/shopDEV?authSource=admin',
    name: process.env.MONGO_DB_NAME || 'shopDEV',
  },
  auth: {
    accessTokenSecret: process.env.JWT_ACCESS_SECRET || 'dev-access-secret-change-me',
    accessTokenExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '2d',
    refreshTokenExpiresDays: Number(process.env.JWT_REFRESH_EXPIRES_DAYS) || 7,
  },
};

const production = {
  app: {
    port: Number(process.env.PORT) || 3001,
    name: process.env.APP_NAME || 'shop-api-pro',
    env,
  },
  db: {
    uri: process.env.MONGO_URI || 'mongodb://notes:notes_password@127.0.0.1:27017/shopPROD?authSource=admin',
    name: process.env.MONGO_DB_NAME || 'shopPROD',
  },
  auth: {
    accessTokenSecret: process.env.JWT_ACCESS_SECRET || 'pro-access-secret-change-me',
    accessTokenExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '2d',
    refreshTokenExpiresDays: Number(process.env.JWT_REFRESH_EXPIRES_DAYS) || 7,
  },
};

const configs = { development, production };

module.exports = configs[env] || configs.development;
