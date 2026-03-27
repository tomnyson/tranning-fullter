const express = require("express");
const cors = require("cors");
const morgan = require("morgan");

const authRoutes = require("./routes/auth.routes");
const profileRoutes = require("./routes/profile.routes");
const categoryRoutes = require("./routes/category.routes");
const transactionRoutes = require("./routes/transaction.routes");
const statisticsRoutes = require("./routes/statistics.routes");
const notFoundMiddleware = require("./middlewares/not-found.middleware");
const errorMiddleware = require("./middlewares/error.middleware");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV !== "test") {
  app.use(morgan("dev"));
}

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Expense Tracker API is running",
    data: {
      version: "1.0.0",
    },
  });
});
app.get("/api/spendings", (req, res) => {
  res.json({
    success: true,
    message: "Spendings retrieved successfully",
    data: [
  {
    "id": 1,
    "title": "Ăn sáng",
    "category": "Ăn uống",
    "amount": 35000,
    "date": "2026-03-20",
    "time": "07:30",
    "note": "Bánh mì và cà phê",
    "type": "expense",
  },
  {
    "id": 2,
    "title": "Đổ xăng",
    "category": "Di chuyển",
    "amount": 80000,
    "date": "2026-03-20",
    "time": "08:15",
    "note": "Đổ xăng đi học",
    "type": "expense",
  },
  {
    "id": 3,
    "title": "Nhận lương part-time",
    "category": "Thu nhập",
    "amount": 1500000,
    "date": "2026-03-20",
    "time": "18:00",
    "note": "Lương làm thêm cuối tuần",
    "type": "income",
  },
  {
    "id": 4,
    "title": "Mua trà sữa",
    "category": "Ăn uống",
    "amount": 45000,
    "date": "2026-03-21",
    "time": "15:20",
    "note": "Uống với bạn",
    "type": "expense",
  },
  {
    "id": 5,
    "title": "Mua sách Flutter",
    "category": "Học tập",
    "amount": 120000,
    "date": "2026-03-21",
    "time": "10:00",
    "note": "Sách lập trình Flutter cơ bản",
    "type": "expense",
  },
  {
    "id": 6,
    "title": "Mua đồ ăn tối",
    "category": "Ăn uống",
    "amount": 70000,
    "date": "2026-03-21",
    "time": "19:10",
    "note": "Cơm gà",
    "type": "expense",
  },
  {
    "id": 7,
    "title": "Nạp tiền điện thoại",
    "category": "Tiện ích",
    "amount": 100000,
    "date": "2026-03-22",
    "time": "09:45",
    "note": "Nạp 4G",
    "type": "expense",
  },
  {
    "id": 8,
    "title": "Mẹ cho tiền",
    "category": "Thu nhập",
    "amount": 500000,
    "date": "2026-03-22",
    "time": "12:00",
    "note": "Chi tiêu tuần này",
    "type": "income",
  },
  {
    "id": 9,
    "title": "Mua áo thun",
    "category": "Mua sắm",
    "amount": 180000,
    "date": "2026-03-22",
    "time": "16:40",
    "note": "Áo mặc đi học",
    "type": "expense",
  },
  {
    "id": 10,
    "title": "Gửi xe",
    "category": "Di chuyển",
    "amount": 10000,
    "date": "2026-03-23",
    "time": "08:05",
    "note": "Gửi xe ở trường",
    "type": "expense",
  },
  {
    "id": 11,
    "title": "Ăn trưa",
    "category": "Ăn uống",
    "amount": 50000,
    "date": "2026-03-23",
    "time": "11:50",
    "note": "Cơm trưa",
    "type": "expense",
  },
  {
    "id": 12,
    "title": "Thưởng dự án nhỏ",
    "category": "Thu nhập",
    "amount": 300000,
    "date": "2026-03-23",
    "time": "20:30",
    "note": "Làm landing page",
    "type": "income",
  },
]

  });
});
app.use("/api", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api", statisticsRoutes);

app.use(notFoundMiddleware);
app.use(errorMiddleware);

module.exports = app;
