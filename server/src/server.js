const app = require("./app");
const { getEnv } = require("./config/env");
const { connectDatabase } = require("./config/database");

async function startServer() {
  try {
    const env = getEnv({ requireMongoUri: true });
    await connectDatabase(env.mongoUri);

    app.listen(env.port, () => {
      console.log(`Server running at http://localhost:${env.port}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
}

module.exports = {
  startServer,
};
