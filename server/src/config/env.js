const dotenv = require("dotenv");

dotenv.config();

function getEnv(options = {}) {
  const env = {
    nodeEnv: process.env.NODE_ENV || "development",
    port: Number(process.env.PORT) || 3000,
    mongoUri: process.env.MONGODB_URI,
    jwtSecret: process.env.JWT_SECRET,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  };

  if (!env.jwtSecret) {
    throw new Error("Missing required environment variable: JWT_SECRET");
  }

  if (options.requireMongoUri && !env.mongoUri) {
    throw new Error("Missing required environment variable: MONGODB_URI");
  }

  return env;
}

module.exports = {
  getEnv,
};
