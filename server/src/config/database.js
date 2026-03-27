const mongoose = require("mongoose");

async function connectDatabase(uri) {
  if (!uri) {
    throw new Error("A MongoDB connection URI is required");
  }

  await mongoose.connect(uri);
}

async function disconnectDatabase() {
  await mongoose.disconnect();
}

async function clearDatabase() {
  const collections = Object.values(mongoose.connection.collections);
  await Promise.all(collections.map((collection) => collection.deleteMany({})));
}

module.exports = {
  connectDatabase,
  disconnectDatabase,
  clearDatabase,
};
