# ElectroShop - Premium Full-Stack E-commerce Web Application

A professional, responsive, and secure full-stack E-commerce platform built with **React, Node.js (Express), MongoDB (Mongoose)**, and **Premium Vanilla CSS** styling.

---

## Features

- **Responsive Grid UI**: Fully adaptive layout designed for mobile, tablet, and desktop views.
- **Dynamic Catalog filtering**: Real-time product search, tab category selectors, rating thresholds, and price ranges.
- **Robust JWT Authentication**: Dual Login/Register panels with custom form validation.
- **Cart Syncing & Management**: Dynamic shopping cart that caches items offline in `localStorage` for guest accounts and syncs with the database upon login.
- **Order Checkout Flow**: Simple billing and address form with inventory checks and automatic stock updates.
- **Customer Order Tracking**: Beautiful history card layout displaying past orders, order details, date stamps, and shipping status.
- **Admin Management Portal**: Comprehensive executive dashboard displaying overall store revenue statistics, product CRUD (Add, Edit, Delete), and a customer order list with status triggers (Pending -> Shipped -> Delivered).

---

## Technology Stack

- **Frontend**: React (Vite), React Router (Vite configuration), Context API (Session & Cart States), Premium Custom CSS.
- **Backend**: Node.js, Express, JSON Web Tokens (JWT), BcryptJS.
- **Database**: MongoDB, Mongoose ODM.

---

## Project Directory Layout

```text
e-commerce/
├── backend/
│   ├── config/db.js               # MongoDB connection client
│   ├── controllers/               # API Controllers (Auth, Products, Cart, Orders)
│   ├── middleware/                # Protect routes & Global Error Interceptors
│   ├── models/                    # Mongoose Database Schemas (User, Product, Cart, Order)
│   ├── routes/                    # REST Endpoint routers
│   ├── scripts/seed.js            # Mock data seeder script
│   ├── .env                       # Environment variables config
│   ├── package.json
│   └── server.js                  # Entry script
├── frontend/
│   ├── src/
│   │   ├── components/            # Header Navbar, Footer, Route Guards, Product Cards
│   │   ├── context/               # AuthState and CartState Providers
│   │   ├── pages/                 # Catalog Home, Product detail, Cart checkout, Success, Admin Panel
│   │   ├── App.jsx                # Router config layout
│   │   ├── index.css              # Custom Vanilla CSS Design System
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── README.md                      # This guide documentation
```

---

## Setup and Running Instructions

### Prerequisites
- **Node.js** (v16+ installed)
- **MongoDB** (Local instance running on `mongodb://127.0.0.1:27017` or a custom URI)

---

### Step 1: Run the Backend Server

1. Open a new terminal in the `backend/` directory:
   ```bash
   cd backend
   ```
2. Install npm dependencies:
   ```bash
   npm install
   ```
3. Initialize the environment variables in a file named `.env`:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/ecommerce
   JWT_SECRET=supersecretkeyforecommerceapp123!
   ```
4. Run the database seeder to load initial mock products and create test accounts:
   ```bash
   npm run seed
   ```
5. Start the backend in development hot-reload mode:
   ```bash
   npm run dev
   ```
   *The backend will connect to MongoDB and start running on [http://localhost:5000](http://localhost:5000)*

---

### Step 2: Run the Frontend App

1. Open a separate terminal in the `frontend/` directory:
   ```bash
   cd frontend
   ```
2. Install npm dependencies:
   ```bash
   npm install
   ```
3. Start the Vite React development server:
   ```bash
   npm run dev
   ```
   *The React web app UI will open on [http://localhost:5173](http://localhost:5173)*

---

## Demo Test Credentials

To facilitate testing, the seeder automatically populates the database with the following demo user accounts:

### 👤 Regular Customer Profile
- **Email**: `user@example.com`
- **Password**: `user123456`
- **Role**: Customer (Allows viewing catalog, adding items, adding shipping address, ordering, and viewing order history).

### 🔑 Administrator Profile
- **Email**: `admin@example.com`
- **Password**: `admin123456`
- **Role**: Admin (Grants access to the **Admin Board** tab to manage catalog items, view global sales stats, and update order tracking statuses).
