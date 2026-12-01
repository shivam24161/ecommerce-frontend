# KANSO — Full-Stack E-Commerce Platform

Complete full-stack e-commerce web application built with **React**, **Node.js**, **Express**, **MongoDB**, **Mongoose**, and **Joi**.

## Project Structure

```
ecommerce-fullstack/
├── backend/
│   ├── src/
│   │   ├── config/        # Environment and MongoDB connection
│   │   ├── controllers/   # Auth, Product, Cart, Order handlers
│   │   ├── middleware/    # JWT protect/admin guard, Joi validator, error handler
│   │   ├── models/        # User, Product, Cart, Order Mongoose schemas
│   │   ├── routes/        # Express REST routes
│   │   ├── seed/          # Sample product & user seed script
│   │   ├── validations/   # Joi validation schemas
│   │   ├── app.js
│   │   └── server.js
│   └── tests/             # API integration tests (node:test + supertest)
└── frontend/
    ├── public/products/   # Product studio SVG illustrations
    └── src/
        ├── api/           # Fetch wrapper & currency formatter
        ├── components/    # Navbar, CartDrawer, ProductCard, ProtectedRoute
        ├── context/       # AuthContext & CartContext (guest + DB sync)
        └── pages/         # Storefront, ProductDetail, Cart, Checkout, Orders, Profile, Admin
```

## Quick Start

### 1. Backend Setup
Ensure MongoDB is running locally (default `mongodb://127.0.0.1:27017/ecommerce_db`) or set `MONGO_URI` in `backend/.env`.

```bash
cd backend
npm install
npm run seed    # Seeds 12 products + demo customer & admin accounts
npm run dev     # Starts API on http://localhost:5000
```

Demo accounts created by `npm run seed`:
- **Customer:** `customer@kanso.store` / `Password123!`
- **Admin:** `admin@kanso.store` / `Password123!`

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev     # Starts Vite dev server on http://localhost:5173
```

### 3. Run Backend Integration Tests

```bash
cd backend
npm test
```
