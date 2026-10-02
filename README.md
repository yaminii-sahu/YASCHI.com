# 🌸 YASCHI.com — Couture-Core & Artisan Fashion E-Commerce

**Yaschi** is an elegant, feminine fashion and beauty e-commerce platform blending a cottagecore/blush pink aesthetic with modern, production-grade web architecture. It delivers a fast, responsive shopping experience optimized across mobile, tablet, laptop, and desktop viewports.

---

## 📑 Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [Tech Stack](#-tech-stack)
- [Architecture & Data Flow](#-architecture--data-flow)
- [Environment Configuration](#-environment-configuration)
- [Installation & Getting Started](#-installation--getting-started)
- [Project Structure](#-project-structure)
- [Private CMS / Admin Studio Notice](#-private-cms--admin-studio-notice)
- [Visual Identity & Design System](#-visual-identity--design-system)
- [License](#-license)

---

## 🌟 Overview

Yaschi offers an immersive shopping destination for couture fashion, corsetry, bespoke dresses, and curated beauty. Designed with meticulous attention to typography, soft blush color harmonies, and intuitive touch/desktop interactions, the platform supports dynamic catalog browsing, multi-category search, cart and wishlist management, interactive gift cards, and an artisan onboarding hub.

---

## ✨ Key Features

- **Universal Cross-Device Header & Navigation**:
  - Consistent navigation across all pages (`index.html`, `shop.html`, `product.html`, `gift-cards.html`, `sell.html`, etc.).
  - Left navigation button ("All") opens a smooth slide-out drawer with accordion navigation on both mobile and laptop/desktop viewports.
  - "All Products" link routes cleanly to the catalog (`shop.html?category=all`) and resets filters without opening the drawer.
  - Interactive search bar with real-time category filtering and enter-to-search support.
  - Dynamic cart badge and wishlist indicator with persistent counts.
  - Delivery location PIN code selector with persistent local storage.

- **Artisan Product Catalog & Filtering**:
  - 32 carefully curated products across 8 couture categories: Corsets, Dresses, Tops & Tunics, Skirts, Bottoms, Shrugs, Jewellery, and Makeup.
  - Interactive faceted filters: category selection, price range sliders, sizing, colors, and sorting (Price Low-to-High, High-to-Low, Newest, Top Rated).
  - Responsive 2-column mobile card layout with quick-view, wishlist toggles, and stock status indicators.

- **Product Detail & Preview Engine (`product.html`)**:
  - High-resolution image gallery with interactive thumbnail switching and magnification preview.
  - Variant selectors (sizes XS–XXL, boutique color swatches).
  - Customer review submission system with star ratings and local persistence.
  - Related product recommendations based on active categories.

- **Interactive Gift Cards Studio (`gift-cards.html`)**:
  - 4 boutique themes: *Blush Rosewater*, *Victorian Lace*, *Golden Wildflower*, and *Couture Noir*.
  - Live card preview updating denomination, custom value, recipient details, and personal message in real time.
  - Delivery date scheduler and direct "Add to Bag" / "Buy Now" checkout flows.

- **Artisan & Seller Portal (`sell.html`)**:
  - Onboarding and partnership application flow for indie fashion designers and creators.
  - Interactive "Product Listing Creator" with real-time live preview card, discount calculator, and simulated publishing to the catalog.

- **Resilient Dual-Mode Architecture**:
  - **Full-Stack Mode**: Node.js + Express backend powered by `node:sqlite` (`yaschi.sqlite`) for fast relational persistence and RESTful API endpoints.
  - **Static / Offline Mode**: Graceful client-side fallback using `localStorage` and optional Supabase cloud synchronization, allowing the storefront to function as a standalone web application without a running backend server.

---

## 🛠️ Tech Stack

| Layer | Technology | Details |
|---|---|---|
| **Frontend** | HTML5, CSS3, JavaScript (ES6+) | Vanilla JS architecture, componentized modules (`js/header.js`, `js/api.js`, `js/cart.js`, `js/wishlist.js`), zero framework bloat |
| **Styling** | Modern CSS | CSS Custom Properties, Flexbox, CSS Grid, mobile-first responsive breakpoints, soft blush palette |
| **Backend** | Node.js, Express 5 | Modular layered MVC architecture (Routes, Controllers, Services, Models, Middlewares) |
| **Database** | SQLite (`node:sqlite`) | Built-in zero-dependency SQLite database (`yaschi.sqlite`), automated column migrations, initial seeding |
| **Security** | Crypto (`node:crypto`), JWT, Rate Limiting | `crypto.scrypt` password hashing, JWT bearer tokens, `express-rate-limit`, secure HTTP headers |
| **Optional Cloud** | Supabase | Client-side cloud backup / sync support via `.env` / config |

---

## 🏛️ Backend Architecture & Directory Layout

Yaschi features a modular, enterprise-grade backend architecture strictly separating concerns:

```text
backend/
├── config/
│   └── index.js             # Environment parsing, secrets, ports & database path
├── db/
│   ├── database.js          # SQLite connection manager with WAL mode & foreign keys
│   ├── schema.js            # Table definitions, safe column migrations & performance indexes
│   └── seeds.js             # Initial bootstrap catalog, categories, gift cards & demo users
├── middleware/
│   ├── auth.js              # JWT authentication & optional guest identification
│   ├── errorHandler.js      # Centralized error formatting & SQLite error mapping
│   ├── rateLimiter.js       # IP rate limiting with express-rate-limit
│   └── validate.js          # Declarative request body validation
├── models/
│   ├── addressModel.js      # Customer shipping addresses
│   ├── cartModel.js         # Session & user cart persistence
│   ├── categoryModel.js     # Couture departments & slug resolution
│   ├── giftCardModel.js     # Gift cards, balances & status
│   ├── orderModel.js        # Multi-item orders & status tracking
│   ├── productModel.js      # Catalog querying, filtering, search, pagination & stock decrement
│   ├── reviewModel.js       # Customer reviews & product rating recalculation
│   ├── sellerModel.js       # Artisan partner ateliers & profiles
│   ├── settingsModel.js     # Hero banners & site configurations
│   ├── userModel.js         # Customer accounts & roles
│   └── wishlistModel.js     # Saved favorites
├── routes/
│   ├── addressRoutes.js     # /api/addresses
│   ├── authRoutes.js        # /api/auth
│   ├── cartRoutes.js        # /api/cart
│   ├── categoryRoutes.js    # /api/categories
│   ├── giftCardRoutes.js    # /api/gift-cards
│   ├── index.js             # Master API router mounting all modules
│   ├── orderRoutes.js       # /api/orders
│   ├── productRoutes.js     # /api/products
│   ├── reviewRoutes.js      # /api/products/:id/reviews
│   ├── sellerRoutes.js      # /api/seller
│   ├── settingsRoutes.js    # /api/settings
│   └── wishlistRoutes.js    # /api/wishlist
├── services/
│   ├── authService.js       # Registration, password hashing, verification & JWT issuance
│   ├── cartService.js       # Server-side price validation & totals computation
│   ├── giftCardService.js   # Code generation, balance deductions & activation
│   ├── orderService.js      # Database price verification, stock checks & order creation
│   ├── productService.js    # Catalog search, category resolution & stock validation
│   └── sellerService.js     # Atelier onboarding & catalog ownership management
└── utils/
    ├── apiResponse.js       # Standardized JSON response helpers & AppError class
    ├── crypto.js            # Secure scrypt hashing and salt generation
    └── session.js           # Session and user ID extraction from headers
```

---

## 🗄️ Relational Database Schema

All data is stored in `yaschi.sqlite` utilizing native `node:sqlite`. Foreign keys and Write-Ahead Logging (`WAL`) are enabled for maximum integrity and concurrency:

- **`users`**: Customer accounts (`id`, `name`, `email`, `password_hash`, `role`, timestamps).
- **`products`**: Couture inventory (`id`, `name`, `slug`, `category`, `price`, `original_price`, `discount`, `description`, `images`, `sizes`, `colors`, `stock`, `rating`, `reviews_count`, `badge`, `featured`, `seller_id`, `is_published`).
- **`categories`**: Navigation departments (`id`, `name`, `slug`, `icon`, `image`, `description`).
- **`product_images`**: Secondary product gallery items with cascade deletion.
- **`cart_items`**: Server-persisted items bound to `session_id` or `user_id`, with unique constraints on `(session_id, product_id, size)`.
- **`wishlist_items`**: User favorites bound to `session_id` or `user_id`.
- **`orders`**: Customer transactions (`id`, `user_id`, `customer_name`, `customer_email`, `customer_phone`, `shipping_address`, `subtotal`, `shipping_cost`, `total`, `payment_method`, `payment_status`, `order_status`).
- **`order_items`**: Itemized lines with prices snapshot from the database at checkout time.
- **`gift_cards`**: Cryptographically unique codes with tracked monetary balance.
- **`sellers`**: Registered artisan ateliers with brand names, founder bios, and department mapping.
- **`addresses`**: User shipping address book.
- **`reviews`**: Verified customer ratings (1–5 stars) and comments.
- **`hero_settings`**: Configurable homepage hero titles, subtitles, and video paths.

---

## 🌐 Complete REST API Reference

All API routes are prefixed with `/api` and return standardized responses:
`{ "success": true, "data": ..., "message": "..." }` or `{ "success": false, "error": "...", "message": "..." }`.

| Endpoint | Method | Auth | Description |
|---|---|---|---|
| **Health** | | | |
| `/api/health` | `GET` | Public | System status and database liveness |
| **Authentication** | | | |
| `/api/auth/register` | `POST` | Public | Register new customer (`name`, `email`, `password`) |
| `/api/auth/login` | `POST` | Public | Authenticate user & receive JWT token |
| `/api/auth/me` | `GET` | Bearer Token | Retrieve authenticated user profile |
| `/api/auth/logout` | `POST` | Optional | Clear user session |
| **Catalog & Products** | | | |
| `/api/products` | `GET` | Public | List products (supports `?category=all`, pagination, price & sorting) |
| `/api/products/:id` | `GET` | Public | Retrieve single product by ID or slug |
| `/api/products/search` | `GET` | Public | Keyword search across titles, descriptions & categories (`?q=`) |
| `/api/products/category/:category` | `GET` | Public | Filter products by category slug |
| `/api/categories` | `GET` | Public | Retrieve all couture departments |
| `/api/categories/:slug` | `GET` | Public | Retrieve category by slug with product count |
| **Shopping Cart** | | | |
| `/api/cart` | `GET` | Session / Bearer | Retrieve active cart with subtotal & item count |
| `/api/cart/items` | `POST` | Session / Bearer | Add product to bag (strictly validates price against DB) |
| `/api/cart/items/:id` | `PUT` | Session / Bearer | Update item quantity |
| `/api/cart/items/:id` | `DELETE` | Session / Bearer | Remove item from cart |
| `/api/cart` | `DELETE` | Session / Bearer | Clear entire cart |
| **Wishlist** | | | |
| `/api/wishlist` | `GET` | Session / Bearer | Retrieve saved favorites |
| `/api/wishlist` | `POST` | Session / Bearer | Toggle item in wishlist |
| `/api/wishlist/:id` | `DELETE` | Session / Bearer | Remove item from wishlist |
| **Orders** | | | |
| `/api/orders` | `POST` | Public / Bearer | Place order (validates prices against DB, decrements stock) |
| `/api/orders/:id` | `GET` | Public / Bearer | Retrieve order details & line items |
| `/api/orders` | `GET` | Bearer Token | Retrieve customer order history |
| **Gift Cards** | | | |
| `/api/gift-cards` | `POST` | Public | Purchase & issue boutique gift card |
| `/api/gift-cards/:code` | `GET` | Public | Validate code and check remaining balance |
| `/api/gift-cards/apply` | `POST` | Public | Apply gift card balance to an order |
| **Artisan & Seller Portal** | | | |
| `/api/seller/register` | `POST` | Public / Bearer | Onboard an artisan atelier |
| `/api/seller/me` | `GET` | Bearer Token | Retrieve logged-in seller atelier profile |
| `/api/seller/products` | `GET` | Public / Bearer | List artisan pieces (`?sellerId=`) |
| `/api/seller/products` | `POST` | Public / Bearer | Publish new piece to catalog |
| `/api/seller/products/:id` | `PUT` | Public / Bearer | Update piece specifications |
| `/api/seller/products/:id` | `DELETE` | Public / Bearer | Remove piece with ownership verification |
| **Customer Reviews** | | | |
| `/api/products/:id/reviews` | `GET` | Public | List reviews for product |
| `/api/products/:id/reviews` | `POST` | Public / Bearer | Submit review and recalculate average rating |
| **Shipping Addresses** | | | |
| `/api/addresses` | `GET` | Bearer Token | Retrieve saved addresses for user |
| `/api/addresses` | `POST` | Bearer Token | Save new shipping address |
| `/api/addresses/:id` | `DELETE` | Bearer Token | Delete shipping address |
| **Homepage & Settings** | | | |
| `/api/settings/hero` | `GET` | Public | Get active hero video, headline, and subtitle |
| `/api/settings/hero` | `PUT` | Admin / Token | Update hero banner settings |

---

## 🔒 Security & Data Integrity

1. **Strict Database Price Validation**: All cart additions and order calculations pull item prices directly from the SQLite database. Client-submitted prices are strictly disregarded.
2. **Password Hashing**: Passwords are securely hashed using Node.js `crypto.scrypt` with a cryptographically generated salt.
3. **Session & JWT Authentication**: Supports guest sessions via `x-session-id` and authenticated customer sessions via `Authorization: Bearer <token>`.
4. **Rate Limiting**: Automated protection against brute-force attacks via `express-rate-limit`.
5. **Security Headers**: Standard defense-in-depth headers configured (`X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`).

---

## 🧪 Automated Testing

Yaschi includes an automated test suite verifying all 34 critical API workflows:

```bash
npm test
```

The test runner launches an ephemeral test server, seeds test records, verifies constraints and returns exit code 0 when all tests pass:

```text
🚀 Starting Yaschi Backend Verification Test Suite...

  ✓ GET /api/health returns ok
  ✓ GET /api/categories returns category list
  ✓ GET /api/products returns products list and pagination
  ✓ GET /api/products?category=all returns all products
  ✓ GET /api/products/:id returns specific product
  ✓ GET /api/products/search?q=corset returns relevant items
  ✓ GET /api/products/search?q=nonexistentxyz returns empty array without error
  ✓ GET /api/products/category/dresses returns only dresses
  ✓ POST /api/auth/register creates user and returns JWT token
  ✓ POST /api/auth/register blocks duplicate email (409 Conflict)
  ✓ POST /api/auth/login logs in user and returns JWT token
  ✓ POST /api/auth/login rejects invalid password (401 Unauthorized)
  ✓ GET /api/auth/me returns authenticated user profile
  ✓ GET /api/auth/me rejects missing or invalid token (401)
  ✓ POST /api/cart/items adds product to cart with backend price validation
  ✓ GET /api/cart returns cart with calculated subtotal and totals
  ✓ PUT /api/cart/items/:id updates quantity
  ✓ DELETE /api/cart/items/:id removes item from cart
  ✓ POST /api/wishlist toggles item in wishlist
  ✓ GET /api/wishlist retrieves user wishlist
  ✓ DELETE /api/wishlist/:id removes item from wishlist
  ✓ POST /api/orders creates order with backend price validation and stock deduction
  ✓ GET /api/orders/:id retrieves order details
  ✓ POST /api/gift-cards creates gift card with minimum value validation
  ✓ GET /api/gift-cards/:code validates active gift card
  ✓ POST /api/seller/register onboards an artisan atelier
  ✓ POST /api/seller/products allows artisan to list piece
  ✓ GET /api/seller/products lists products for specific seller
  ✓ PUT /api/seller/products/:id updates artisan product
  ✓ POST /api/products/:id/reviews submits review and updates product rating
  ✓ GET /api/products/:id/reviews retrieves product reviews
  ✓ POST /api/addresses saves shipping address for authenticated user
  ✓ GET /api/addresses lists addresses for user
  ✓ DELETE /api/seller/products/:id deletes product

========================================
🎯 Test Summary: 34 passed, 0 failed
========================================
```

---

## 🔐 Environment Configuration

The application includes an environment template file: [`.env.example`](.env.example).

To configure your local environment:

1. Copy `.env.example` to create your local `.env` file:
   ```bash
   cp .env.example .env
   ```

2. Configure the variables to match your environment:
   ```env
   PORT=3000
   NODE_ENV=development
   DATABASE_URL=sqlite:yaschi.sqlite
   AUTH_SECRET=your-production-auth-secret-here
   JWT_SECRET=your-production-jwt-secret-here
   ```

> [!CAUTION]
> Never commit `.env`, `.env.local`, or any private security keys to Git. These patterns are strictly ignored by `.gitignore`.

---

## 🚀 Installation & Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (version 18.0.0 or higher recommended, Node 22+ tested)
- `npm` (bundled with Node.js)

### 1. Clone the Repository

```bash
git clone https://github.com/yaminisahu1302-jpg/YASCHI.com.git
cd YASCHI.com
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Run Backend Verification Tests

```bash
npm test
```

### 4. Start the Server

```bash
npm start
```
*Alternatively, run in development watch mode:*
```bash
npm run dev
```

### 5. Access the Website

Open your browser and navigate to:
```
http://localhost:3000
```

---

## 🛡️ Private CMS / Admin Studio Notice

> [!IMPORTANT]
> The **Yaschi CMS / Admin Studio** is maintained as an independent, private administration tool.
>
> All CMS frontend files, admin dashboards, and proprietary management interfaces (`/admin/`, `/cms/`, `/studio/`) are **strictly excluded from this public repository** via [`.gitignore`](.gitignore) and are kept in a separate, secure local or private deployment environment.
>
> This repository contains the complete public-facing storefront, database schemas, and API layer necessary to run and develop the Yaschi e-commerce platform.

---

## 🎨 Visual Identity & Design System

The visual identity of Yaschi is centered around softness, artisan craft, and romantic sophistication:

- **Soft Blush Pink**: `#fbf6f6` / `#d8b4b6` (Backgrounds, subtle accents)
- **Rose Cream**: `#fffaf8` (Cards, elevated surfaces)
- **Muted Sage Green**: `#9aada0` (Badges, botanical accents)
- **Charcoal Espresso**: `#2d2522` / `#5a4d47` (Legible luxury typography)
- **Couture Typography**: *Playfair Display*, *Cormorant Garamond*, and *Montserrat*

---

## 📄 License

All rights reserved © Yaschi Couture & Artisan Fashion.

