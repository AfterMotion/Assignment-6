# VoltGrid | Electric Gadgets Management Dashboard

Full-stack Electric Gadgets Inventory, Role-Based Access Control, Cart, Checkout, and Sales Analytics dashboard built with React, Redux Toolkit (RTK Query), TypeScript, Node.js, Express, and MongoDB (Mongoose).

## Project Structure

- `client/` - React + Vite + TypeScript + Tailwind CSS + Redux Toolkit + RTK Query frontend
- `server/` - Modular Express + TypeScript + Mongoose + JWT + Zod backend API

## Key Features

### 1. Authentication & Role-Based Access Control (JWT)
- **User Registration & Login** with bcrypt password hashing and signed JWT tokens.
- **User Role**: Can add new gadgets, view gadgets they added, update/delete only their own gadgets, add their gadgets to cart, complete sales, and view their own sales history.
- **Manager Role**: Full visibility across all inventory gadgets, can edit/delete any gadget, perform bulk deletes across selected items, complete sales, and inspect full store sales history.

### 2. Electric Gadgets Management & Filtering
- Full CRUD operations backed by **RTK Query** with cache tag invalidation (`Gadgets`, `Gadget`, `Sales`) and automatic plus manual **Re-fetching**.
- **Duplicate & Edit (Create Variant)**: One-click duplication from any gadget card or table row opens the specification form pre-filled to create a new variant.
- **Bulk Delete (Manager)**: Select individual or all visible gadgets and delete multiple items in one confirmed batch operation.
- **Multi-Parameter Hardware Filtering**:
  - Quick search (product name, brand, model number, tags, compatibility)
  - Price range (min / max)
  - Release date range & release year
  - Real-time brand & model number search
  - Category, Operating System, and Power Source selectors
  - Multi-select Connectivity chips (`Wi-Fi`, `Bluetooth`, `USB-C`, `5G`, `NFC`, `HDMI`, `Thunderbolt`)
  - Hardware specs (camera resolution, storage capacity, screen size, max weight in grams, compatibility, tags)
  - Grid view & dense Table view switcher

### 3. Cart & Checkout Point of Sale
- **Add to Cart** directly from inventory cards/rows; automatically disables when an item is already in the cart to prevent duplicate entries.
- **Checkout Page** displays live line subtotals, total units, and total amount, with `+` / `-` quantity steppers strictly bounded by available stock (`1 <= qty <= stock`), plus item removal.
- **Automatic Zero-Stock Removal**: When a completed sale brings a gadget's remaining stock to zero, that gadget is automatically removed from inventory.
- **Transaction Record & Receipt**: Captures buyer name, contact number, and selling date, then displays a printable receipt summary.

### 4. Sales History & Analytics
- Categorized by **Daily**, **Weekly**, **Monthly**, and **Yearly** intervals.
- Period KPIs (Revenue, Units Sold, Transactions, Average Order Value), interactive bar chart breakdown, and searchable transaction ledger.

## Demo Accounts (Auto-Seeded)

| Role | Email | Password |
| :--- | :--- | :--- |
| Manager | `manager@voltgrid.io` | `password123` |
| User | `user@voltgrid.io` | `password123` |

## Local Setup

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas URI). In development, if local MongoDB is not running and `USE_MEMORY_DB=auto` is set in `server/.env`, the server automatically starts a persistent embedded MongoDB instance for local testing.

### 1. Start the Backend Server

```bash
cd server
npm install
cp .env.example .env
npm run dev
```

The API runs on `http://localhost:5000`.

### 2. Start the Frontend Client

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

The app runs on `http://localhost:5173`.

## API Endpoints Overview

- `POST /api/auth/register` - Register a new User or Manager
- `POST /api/auth/login` - Authenticate and receive JWT token
- `GET /api/auth/me` - Get current authenticated user
- `GET /api/gadgets` - List gadgets (role-scoped, supports all hardware query filters)
- `POST /api/gadgets` - Create a new gadget
- `GET /api/gadgets/:id` - Get gadget details
- `PATCH /api/gadgets/:id` - Update gadget (owner or manager)
- `DELETE /api/gadgets/:id` - Delete gadget (owner or manager)
- `POST /api/gadgets/bulk-delete` - Bulk delete gadgets (manager only)
- `POST /api/sales` - Record a sale, decrement stock, and delete zero-stock items
- `GET /api/sales?period=daily|weekly|monthly|yearly` - Categorized sales history and chart summary
