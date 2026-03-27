const test = require("node:test");
const assert = require("node:assert/strict");

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-secret";
process.env.JWT_EXPIRES_IN = "1h";

const request = require("supertest");
const { MongoMemoryServer } = require("mongodb-memory-server");

const app = require("../src/app");
const { connectDatabase, disconnectDatabase, clearDatabase } = require("../src/config/database");
const Category = require("../src/models/Category");
const Transaction = require("../src/models/Transaction");

let mongoServer;

async function registerAndLogin(user = {}) {
  const payload = {
    name: user.name || "Test User",
    email: user.email || "test@example.com",
    password: user.password || "password123",
  };

  const registerResponse = await request(app).post("/api/register").send(payload);

  return {
    user: registerResponse.body.data.user,
    token: registerResponse.body.data.token,
    credentials: payload,
  };
}

test.before(async () => {
  mongoServer = await MongoMemoryServer.create({
    instance: {
      ip: "127.0.0.1",
    },
  });
  process.env.MONGODB_URI = mongoServer.getUri();
  await connectDatabase(process.env.MONGODB_URI);
});

test.after(async () => {
  await disconnectDatabase();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

test.beforeEach(async () => {
  await clearDatabase();
});

test("registers a user and returns a token", async () => {
  const response = await request(app).post("/api/register").send({
    name: "Son Le",
    email: "son@example.com",
    password: "password123",
  });

  assert.equal(response.statusCode, 201);
  assert.equal(response.body.success, true);
  assert.ok(response.body.data.token);
  assert.equal(response.body.data.user.email, "son@example.com");
});

test("rejects duplicate registration", async () => {
  await registerAndLogin();

  const response = await request(app).post("/api/register").send({
    name: "Test User",
    email: "test@example.com",
    password: "password123",
  });

  assert.equal(response.statusCode, 409);
});

test("logs in an existing user and rejects invalid credentials", async () => {
  await registerAndLogin();

  const successResponse = await request(app).post("/api/login").send({
    email: "test@example.com",
    password: "password123",
  });

  assert.equal(successResponse.statusCode, 200);
  assert.ok(successResponse.body.data.token);

  const failureResponse = await request(app).post("/api/login").send({
    email: "test@example.com",
    password: "wrong-password",
  });

  assert.equal(failureResponse.statusCode, 401);
});

test("protects private routes without a token", async () => {
  const endpoints = [
    ["/api/profile", "get"],
    ["/api/categories", "get"],
    ["/api/transactions", "get"],
    ["/api/summary", "get"],
    ["/api/statistics/monthly", "get"],
  ];

  for (const [url, method] of endpoints) {
    const response = await request(app)[method](url);
    assert.equal(response.statusCode, 401);
  }
});

test("creates categories, prevents duplicates, and blocks deletion when in use", async () => {
  const { token } = await registerAndLogin();

  const createResponse = await request(app)
    .post("/api/categories")
    .set("Authorization", `Bearer ${token}`)
    .send({
      name: "Salary",
      type: "income",
    });

  assert.equal(createResponse.statusCode, 201);

  const duplicateResponse = await request(app)
    .post("/api/categories")
    .set("Authorization", `Bearer ${token}`)
    .send({
      name: "Salary",
      type: "income",
    });

  assert.equal(duplicateResponse.statusCode, 409);

  const categoryId = createResponse.body.data.id;

  await request(app)
    .post("/api/transactions")
    .set("Authorization", `Bearer ${token}`)
    .send({
      title: "Monthly salary",
      amount: 1500,
      type: "income",
      category: categoryId,
      date: "2026-03-01",
      note: "Salary received",
    });

  const deleteResponse = await request(app)
    .delete(`/api/categories/${categoryId}`)
    .set("Authorization", `Bearer ${token}`);

  assert.equal(deleteResponse.statusCode, 409);
});

test("prevents using another user's category and mismatched category type", async () => {
  const owner = await registerAndLogin({
    name: "Owner",
    email: "owner@example.com",
  });
  const stranger = await registerAndLogin({
    name: "Stranger",
    email: "stranger@example.com",
  });

  const incomeCategoryResponse = await request(app)
    .post("/api/categories")
    .set("Authorization", `Bearer ${owner.token}`)
    .send({
      name: "Owner Salary",
      type: "income",
    });

  const foreignCategoryId = incomeCategoryResponse.body.data.id;

  const foreignUseResponse = await request(app)
    .post("/api/transactions")
    .set("Authorization", `Bearer ${stranger.token}`)
    .send({
      title: "Hack attempt",
      amount: 50,
      type: "income",
      category: foreignCategoryId,
      date: "2026-03-02",
      note: "Should fail",
    });

  assert.equal(foreignUseResponse.statusCode, 404);

  const mismatchedTypeResponse = await request(app)
    .post("/api/transactions")
    .set("Authorization", `Bearer ${owner.token}`)
    .send({
      title: "Wrong type",
      amount: 50,
      type: "expense",
      category: foreignCategoryId,
      date: "2026-03-02",
      note: "Should fail",
    });

  assert.equal(mismatchedTypeResponse.statusCode, 400);
});

test("lists, filters, updates, and deletes transactions with ownership enforced", async () => {
  const firstUser = await registerAndLogin({
    name: "First User",
    email: "first@example.com",
  });
  const secondUser = await registerAndLogin({
    name: "Second User",
    email: "second@example.com",
  });

  const incomeCategory = await request(app)
    .post("/api/categories")
    .set("Authorization", `Bearer ${firstUser.token}`)
    .send({
      name: "Salary",
      type: "income",
    });

  const expenseCategory = await request(app)
    .post("/api/categories")
    .set("Authorization", `Bearer ${firstUser.token}`)
    .send({
      name: "Food",
      type: "expense",
    });

  const incomeCategoryId = incomeCategory.body.data.id;
  const expenseCategoryId = expenseCategory.body.data.id;

  await request(app)
    .post("/api/transactions")
    .set("Authorization", `Bearer ${firstUser.token}`)
    .send({
      title: "Salary March",
      amount: 2000,
      type: "income",
      category: incomeCategoryId,
      date: "2026-03-01",
      note: "Company payment",
    });

  const expenseTransaction = await request(app)
    .post("/api/transactions")
    .set("Authorization", `Bearer ${firstUser.token}`)
    .send({
      title: "Lunch",
      amount: 20,
      type: "expense",
      category: expenseCategoryId,
      date: "2026-03-02",
      note: "Noodle soup",
    });

  const transactionId = expenseTransaction.body.data.id;

  const listResponse = await request(app)
    .get("/api/transactions?page=1&limit=1&type=expense&search=noodle")
    .set("Authorization", `Bearer ${firstUser.token}`);

  assert.equal(listResponse.statusCode, 200);
  assert.equal(listResponse.body.meta.total, 1);
  assert.equal(listResponse.body.data[0].title, "Lunch");

  const detailResponse = await request(app)
    .get(`/api/transactions/${transactionId}`)
    .set("Authorization", `Bearer ${firstUser.token}`);

  assert.equal(detailResponse.statusCode, 200);
  assert.equal(detailResponse.body.data.category.type, "expense");

  const foreignDetailResponse = await request(app)
    .get(`/api/transactions/${transactionId}`)
    .set("Authorization", `Bearer ${secondUser.token}`);

  assert.equal(foreignDetailResponse.statusCode, 404);

  const updateResponse = await request(app)
    .put(`/api/transactions/${transactionId}`)
    .set("Authorization", `Bearer ${firstUser.token}`)
    .send({
      note: "Updated note",
    });

  assert.equal(updateResponse.statusCode, 200);
  assert.equal(updateResponse.body.data.note, "Updated note");

  const deleteResponse = await request(app)
    .delete(`/api/transactions/${transactionId}`)
    .set("Authorization", `Bearer ${firstUser.token}`);

  assert.equal(deleteResponse.statusCode, 200);

  const storedTransaction = await Transaction.findById(transactionId);
  assert.equal(storedTransaction, null);
});

test("returns summary and monthly statistics for the requested year", async () => {
  const { token } = await registerAndLogin();

  const incomeCategory = await request(app)
    .post("/api/categories")
    .set("Authorization", `Bearer ${token}`)
    .send({
      name: "Salary",
      type: "income",
    });

  const expenseCategory = await request(app)
    .post("/api/categories")
    .set("Authorization", `Bearer ${token}`)
    .send({
      name: "Rent",
      type: "expense",
    });

  await request(app)
    .post("/api/transactions")
    .set("Authorization", `Bearer ${token}`)
    .send({
      title: "Salary January",
      amount: 1000,
      type: "income",
      category: incomeCategory.body.data.id,
      date: "2026-01-05",
      note: "January salary",
    });

  await request(app)
    .post("/api/transactions")
    .set("Authorization", `Bearer ${token}`)
    .send({
      title: "Rent January",
      amount: 400,
      type: "expense",
      category: expenseCategory.body.data.id,
      date: "2026-01-07",
      note: "Apartment rent",
    });

  await request(app)
    .post("/api/transactions")
    .set("Authorization", `Bearer ${token}`)
    .send({
      title: "Salary March",
      amount: 1200,
      type: "income",
      category: incomeCategory.body.data.id,
      date: "2026-03-01",
      note: "March salary",
    });

  const summaryResponse = await request(app)
    .get("/api/summary")
    .set("Authorization", `Bearer ${token}`);

  assert.equal(summaryResponse.statusCode, 200);
  assert.equal(summaryResponse.body.data.totalIncome, 2200);
  assert.equal(summaryResponse.body.data.totalExpense, 400);
  assert.equal(summaryResponse.body.data.balance, 1800);

  const statisticsResponse = await request(app)
    .get("/api/statistics/monthly?year=2026")
    .set("Authorization", `Bearer ${token}`);

  assert.equal(statisticsResponse.statusCode, 200);
  assert.equal(statisticsResponse.body.data.year, 2026);
  assert.equal(statisticsResponse.body.data.months.length, 12);
  assert.equal(statisticsResponse.body.data.months[0].totalIncome, 1000);
  assert.equal(statisticsResponse.body.data.months[0].totalExpense, 400);
  assert.equal(statisticsResponse.body.data.months[2].totalIncome, 1200);
  assert.equal(statisticsResponse.body.data.months[11].balance, 0);
});

test("updates profile and returns only the current user's categories", async () => {
  const firstUser = await registerAndLogin({
    name: "Alpha",
    email: "alpha@example.com",
  });
  const secondUser = await registerAndLogin({
    name: "Beta",
    email: "beta@example.com",
  });

  await request(app)
    .post("/api/categories")
    .set("Authorization", `Bearer ${firstUser.token}`)
    .send({
      name: "Food",
      type: "expense",
    });

  await request(app)
    .post("/api/categories")
    .set("Authorization", `Bearer ${secondUser.token}`)
    .send({
      name: "Salary",
      type: "income",
    });

  const profileResponse = await request(app)
    .put("/api/profile")
    .set("Authorization", `Bearer ${firstUser.token}`)
    .send({
      name: "Alpha Updated",
      password: "newpassword123",
    });

  assert.equal(profileResponse.statusCode, 200);
  assert.equal(profileResponse.body.data.name, "Alpha Updated");

  const categoriesResponse = await request(app)
    .get("/api/categories")
    .set("Authorization", `Bearer ${firstUser.token}`);

  assert.equal(categoriesResponse.statusCode, 200);
  assert.equal(categoriesResponse.body.data.length, 1);
  assert.equal(categoriesResponse.body.data[0].name, "Food");

  const loginResponse = await request(app).post("/api/login").send({
    email: "alpha@example.com",
    password: "newpassword123",
  });

  assert.equal(loginResponse.statusCode, 200);

  const secondUserCategoryCount = await Category.countDocuments({});
  assert.equal(secondUserCategoryCount, 2);
});
