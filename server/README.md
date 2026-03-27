# Expense Tracker MVC API

REST API quản lý thu chi được xây dựng bằng `Express`, `Mongoose`, `JWT`, `bcrypt` theo mô hình MVC.

## Yêu cầu

- Node.js 20+
- MongoDB chạy cục bộ hoặc chuỗi kết nối MongoDB hợp lệ

## Cài đặt

```bash
npm install
cp .env.example .env
```

Cập nhật file `.env`:

```env
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/expense-tracker-mvc
JWT_SECRET=super-secret-key
JWT_EXPIRES_IN=7d
```

## Chạy dự án

```bash
npm run dev
```

Hoặc:

```bash
npm start
```

## Seed dữ liệu mẫu

```bash
npm run seed
```

Tài khoản mẫu sau khi seed:

- Email: `demo@example.com`
- Password: `password123`

## Chạy test

```bash
npm test
```

## API chính

- `POST /api/register`
- `POST /api/login`
- `GET /api/profile`
- `PUT /api/profile`
- `GET /api/categories`
- `POST /api/categories`
- `DELETE /api/categories/:id`
- `POST /api/transactions`
- `GET /api/transactions`
- `GET /api/transactions/:id`
- `PUT /api/transactions/:id`
- `DELETE /api/transactions/:id`
- `GET /api/summary`
- `GET /api/statistics/monthly?year=2026`

## Query hỗ trợ cho transactions

- `page`
- `limit`
- `type`
- `category`
- `from`
- `to`
- `search`

## Postman

Collection nằm tại:

- `postman/expense-tracker.postman_collection.json`

## Cấu trúc thư mục

```text
src/
  config/
  controllers/
  middlewares/
  models/
  routes/
  services/
  utils/
  validators/
scripts/
tests/
```
