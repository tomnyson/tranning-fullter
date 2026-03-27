const bcrypt = require("bcryptjs");

const { getEnv } = require("../src/config/env");
const { connectDatabase, disconnectDatabase } = require("../src/config/database");
const User = require("../src/models/User");
const Category = require("../src/models/Category");
const Transaction = require("../src/models/Transaction");

async function seed() {
  const env = getEnv({ requireMongoUri: true });

  await connectDatabase(env.mongoUri);

  await Promise.all([
    Transaction.deleteMany({}),
    Category.deleteMany({}),
    User.deleteMany({}),
  ]);

  const user = await User.create({
    name: "Demo User",
    email: "demo@example.com",
    passwordHash: await bcrypt.hash("password123", 12),
    role: "user",
  });

  const [salaryCategory, foodCategory, transportCategory] = await Category.create([
    {
      name: "Salary",
      type: "income",
      user: user._id,
    },
    {
      name: "Food",
      type: "expense",
      user: user._id,
    },
    {
      name: "Transport",
      type: "expense",
      user: user._id,
    },
  ]);

  await Transaction.create([
    {
      title: "March Salary",
      amount: 1500,
      type: "income",
      category: salaryCategory._id,
      user: user._id,
      date: new Date("2026-03-01"),
      note: "Monthly salary",
    },
    {
      title: "Lunch",
      amount: 12.5,
      type: "expense",
      category: foodCategory._id,
      user: user._id,
      date: new Date("2026-03-02"),
      note: "Office lunch",
    },
    {
      title: "Bus card",
      amount: 20,
      type: "expense",
      category: transportCategory._id,
      user: user._id,
      date: new Date("2026-03-05"),
      note: "Monthly transport top-up",
    },
  ]);

  console.log("Seed completed successfully");
  console.log("Demo credentials:");
  console.log("Email: demo@example.com");
  console.log("Password: password123");
}

seed()
  .catch((error) => {
    console.error("Seed failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDatabase();
  });
