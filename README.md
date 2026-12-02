# CodeAlpha_DiranWears — Diran Wears Editorial Fashion Store

A full-stack contemporary e-commerce storefront built for **CodeAlpha Full Stack Development Internship — Task 1: Simple E-commerce Store**.

Diran Wears pairs an editorial Nigerian fashion storefront with a unified **Express.js** backend and persistent **SQLite (`node:sqlite`)** database covering catalog filtering, variant stock control, shopping bag persistence, custom tee personalization, user authentication, and server-calculated transactional order processing.

---

## Key Features

- **Editorial Storefront & Catalog**:
  - Multi-screen responsive storefront (Welcome, Home, Shop/Search, Product Detail, Shop the Look ensemble builder, Custom Tee Studio, Saved Pieces, Shopping Bag, Login, Register, 3-step Checkout, Order Confirmation, Order History, Order Detail).
  - Real-time search, category filtering, size/tone filters, in-stock filter, and price/newest sorting backed by `/api/products`.
  - Colorway and size variant selectors with live atelier inventory tracking and sold-out state handling.
  - Light and dark editorial themes plus Progressive Web App (PWA) installability.
- **Persistent Shopping Bag & Saved Pieces**:
  - Guest and authenticated user shopping bags persisted to SQLite (`cart_items` and `saved_items`).
  - Automatic guest-to-user bag and saved-items merge upon sign-in or registration.
- **Custom Tee Studio**:
  - Interactive live front/back jersey garment preview with custom monogram/text, placement (`left-chest`, `center-chest`, `upper-back`), serif/sans typography, and ink color options validated server-side.
- **User Registration, Login & Session Auth**:
  - Passwords hashed with Node's `crypto.scryptSync` + per-user 16-byte random salt and timing-safe verification (`crypto.timingSafeEqual`).
  - Opaque 256-bit bearer tokens hashed via SHA-256 and stored in `sessions` with 7-day expiry.
- **Server-Authoritative Checkout & Order History**:
  - Checkout supports guest and signed-in customers across Ikoyi Studio Pickup, Lagos Priority Courier, and Nationwide Express Air Cargo.
  - All unit prices, customization fees, shipping fees, and order totals are computed strictly on the server inside a `BEGIN IMMEDIATE` transaction that atomically checks and decrements variant stock and deduplicates double-submits via `idempotency_key`.
  - **Payment Scope**: Runs in **Demo Order Mode** — no real payment card details or financial charges are collected.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Vite, `vite-plugin-pwa`, Lucide Icons
- **Backend**: Node.js (`v22+`), Express.js (`server.ts`)
- **Database**: Built-in Node SQLite (`node:sqlite` / `DatabaseSync`) with WAL mode and foreign key enforcement

---

## Project Structure

```text
├── server.ts                  # Unified Express API + Vite dev / production dist server
├── server/
│   ├── db.ts                  # SQLite schema initialization & scrypt/token helpers
│   ├── seed.ts                # Idempotent database migration & seed script
│   └── catalogData.ts         # Server catalog dataset & demo user/order seed data
├── src/
│   ├── App.tsx                # Application shell, state coordination & routing
│   ├── services/api.ts        # Typed frontend API client (in-memory auth token + guest ID)
│   ├── data/mockData.ts       # Bundled Vite asset imports, formatting & look config
│   ├── types/store.ts         # Shared TypeScript domain interfaces
│   ├── utils/atelierAudio.ts  # Intro chime audio utility
│   └── components/
│       ├── Header.tsx
│       ├── Footer.tsx
│       ├── BagDrawer.tsx
│       ├── MobileBottomNav.tsx
│       ├── AppIntroSplash.tsx
│       └── screens/           # Storefront, auth, bag, checkout & order screens
├── public/                    # PWA icons and favicons
├── .env.example               # Environment variable template
├── package.json
└── vite.config.ts
```

---

## Database Schema (SQLite)

Initialized automatically on boot by `server/db.ts` and seeded via `server/seed.ts`:

- `users` (`id`, `first_name`, `last_name`, `email`, `phone`, `password_hash`, `role`, `created_at`)
- `sessions` (`token_hash`, `user_id` -> `users.id`, `expires_at`, `created_at`)
- `products` (`id`, `slug`, `name`, `subtitle`, `category`, `description`, `fabric_details_json`, `care_instructions_json`, `base_price_kobo`, `is_available`, `is_featured`, `is_new_arrival`, `is_customizable`)
- `product_variants` (`id`, `product_id` -> `products.id`, `sku`, `color_name`, `color_hex`, `size`, `stock`, `price_kobo`)
- `product_images` (`id`, `product_id` -> `products.id`, `url`, `alt`, `is_primary`, `sort_order`)
- `cart_items` (`id`, `owner_key`, `product_id` -> `products.id`, `variant_id` -> `product_variants.id`, `quantity`, `customization_json`, `created_at`)
- `saved_items` (`owner_key`, `product_id` -> `products.id`, `created_at`)
- `orders` (`id`, `order_reference`, `user_id` -> `users.id`, `guest_key`, `customer_email`, `status`, `subtotal_kobo`, `shipping_kobo`, `total_kobo`, `item_count`, `shipping_address_json`, `delivery_method`, `payment_method`, `idempotency_key`, `created_at`)
- `order_items` (`id`, `order_id` -> `orders.id`, `product_id` -> `products.id`, `variant_id` -> `product_variants.id`, `product_name`, `color_name`, `size`, `price_at_purchase_kobo`, `quantity`, `subtotal_kobo`, `image`, `customization_json`)

---

## API Endpoints

| Method & Path | Auth | Description |
| --- | --- | --- |
| `GET /api/health` | Public | Database connection check and table record counts |
| `GET /api/products` | Public | List products with optional `search`, `category`, `size`, `color`, `inStock`, `sort` |
| `GET /api/products/:slugOrId` | Public | Retrieve single product details, variants, and images |
| `POST /api/auth/register` | Public | Create customer account (`scrypt` password hash) and merge guest bag/saved |
| `POST /api/auth/login` | Public | Authenticate user, issue 7-day bearer token, merge guest bag/saved |
| `POST /api/auth/logout` | Bearer | Revoke active session token |
| `GET /api/auth/me` | Bearer | Return currently authenticated user profile |
| `GET /api/cart` | Bearer / Guest ID | Fetch persistent shopping bag items |
| `POST /api/cart` | Bearer / Guest ID | Add variant(s) and validated customizations with stock enforcement |
| `PATCH /api/cart/:itemId` | Bearer / Guest ID | Update cart line quantity (or delete if `<= 0`) |
| `DELETE /api/cart/:itemId` | Bearer / Guest ID | Remove item from bag |
| `GET /api/saved` | Bearer / Guest ID | Fetch saved product IDs |
| `POST /api/saved/:productId/toggle` | Bearer / Guest ID | Save or unsave a product |
| `POST /api/orders` | Public / Bearer / Guest ID | Transactional order placement with server-side price/shipping calculation, atomic stock decrement, and idempotency protection |
| `GET /api/orders` | Bearer | List authenticated user's persisted orders |
| `GET /api/orders/:idOrRef` | Owner Bearer / Guest ID | Retrieve single order confirmation or order detail |

---

## Setup & Running Locally

### Prerequisites

- Node.js `v22.5+` (for built-in `node:sqlite`) and `npm`

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` if you want custom values:

```bash
cp .env.example .env
```

Default values:

- `PORT="3000"`
- `DATABASE_PATH="./data/diranwears.db"`

### 3. Initialize & Seed Database

```bash
npm run seed
```

### 4. Start Development Server

```bash
npm run dev
```

Open `http://localhost:3000`.

### 5. Production Build & Start

```bash
npm run build
npm start
```

---

## Demo Account Credentials

Use the pre-seeded customer profile or click **"Fill Demo Credentials"** on the Sign In screen:

- **Email**: `seun@diranwears.com`
- **Password**: `DemoPass2026!`
