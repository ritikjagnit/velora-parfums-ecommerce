<div align="center">

# VELORA Parfums — Luxury Perfumes & Artisanal Attars E-Commerce Platform

**A full-stack, production-grade D2C luxury fragrance e-commerce platform built with React, Vite, Tailwind CSS, Framer Motion, GSAP, Lenis, Java 21, Spring Boot 3.x, PostgreSQL, and Flyway.**

[![Live Demo](https://img.shields.io/badge/Live_Demo-Visit_Storefront-4A1424?style=for-the-badge&logo=cloudflare&logoColor=white)](https://velora-parfums-ecommerce.ritikjagnit.workers.dev/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![React Native](https://img.shields.io/badge/React_Native-Expo_52-000020?style=for-the-badge&logo=expo&logoColor=white)](https://expo.dev/)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.4-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![Java](https://img.shields.io/badge/Java-21-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)](https://openjdk.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-18-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)

</div>

---

## Live Preview & Screenshots

**Live Storefront URL:** [https://velora-parfums-ecommerce.ritikjagnit.workers.dev/](https://velora-parfums-ecommerce.ritikjagnit.workers.dev/)

### 1. Editorial Hero & Fragrance Lineup
![VELORA Parfums Hero](docs/screenshots/home-hero.png)

### 2. Shop All Fragrances & Filter Bar
![VELORA Shop All](docs/screenshots/shop.png)

### 3. Product Details, Bottle Size Selector & PIN Delivery Checker
![VELORA Product Details](docs/screenshots/product-details.png)

### 4. Olfactory Collections
![VELORA Collections](docs/screenshots/categories.png)

---

## Why VELORA?

VELORA Parfums is engineered as a complete, real-world D2C luxury fragrance storefront and SaaS-style admin console—combining high-fashion editorial aesthetics with enterprise-grade backend security and PostgreSQL persistence.

### Key Highlights
- **Luxury Design System:** Warm ivory (`#F7F4EF`), deep burgundy (`#4A1424`), muted rose (`#C7939A`), dark charcoal (`#1E1B1C`), and soft champagne (`#D9C3A3`) paired with `Cormorant Garamond` and `Plus Jakarta Sans`.
- **Cinematic Motion & Smooth Scroll:** Branded `Preloader`, **Lenis** smooth scrolling, **GSAP ScrollTrigger** marquee, mouse-parallax hero, hover image crossfade & zoom, magnetic buttons, slide-out bag drawer, and `prefers-reduced-motion` support.
- **Interactive Fragrance Experience:**
  - 3-Step **Find Your Scent Quiz** (`ScentQuizModal`)
  - **Scent & Note Bar** + **Fragrance Finder** + **Concentration & Longevity Comparison Table**
  - 4-Scene **Campaign Film Reel** (`CampaignAdPlayer`) with `.mp4` video support
  - **Guest-to-User Cart Merge** on login, **Razorpay `checkout.js`** integration with server-side HMAC-SHA256 verification, **Cash on Delivery (COD)**, and **Printable PDF Order Invoices**.
- **Separate Admin SaaS Console (`/admin`):** Role-protected (`ROLE_ADMIN`) dashboard with live revenue/order KPIs, low-stock alerts, product CRUD with **one-click Cloudinary upload**, order fulfillment & courier AWB tracking modal, customer management, coupon creation, review moderation, and newsletter subscribers.
- **React Native Mobile App (`velora-mobile`):** Cross-platform Android & iOS Expo app sharing the same Spring Boot REST API—featuring Home, Shop, Product Details with PIN checker, persistent Cart with guest-to-user merge, Checkout, Live 5-Step Order Tracking, Wishlist, and EAS Android `.apk` build support.
- **Spring Boot 3.4 + PostgreSQL Security:** BCrypt password hashing, JWT access + rotating refresh tokens, endpoint rate limiting, pessimistic stock locking (`findByIdForUpdate`) to prevent overselling, `Idempotency-Key` duplicate order protection, and Flyway database migrations.

---

## Project Architecture

```text
velora-frontend/                  # React 19 + Vite + Tailwind + Framer Motion + GSAP + Lenis
├── public/images/                # Static assets
└── src/
    ├── animations/               # Preloader, SmoothScroll (Lenis), MotionPrimitives
    ├── components/               # Navbar, CartDrawer, ProductCard, CampaignAdPlayer, ScentQuizModal, OrderInvoiceModal, Footer
    ├── context/                  # AuthContext, CartContext (with guest sync), WishlistContext, ToastContext
    ├── data/                     # Fallback catalog data
    ├── layouts/                  # MainLayout, AdminLayout
    ├── pages/                    # 20 Customer Pages + 4 Admin Console Pages
    ├── services/                 # Axios client with JWT refresh-token rotation
    └── utils/                    # INR formatting, discount & recently viewed helpers

velora-mobile/                    # React Native (Expo SDK 52) Android & iOS App
├── App.js                        # Bottom Tab & Native Stack Navigation
├── eas.json                      # EAS Build config (Android APK preview profile)
└── src/
    ├── components/               # Reusable ProductCard
    ├── context/                  # AuthContext, CartContext, WishlistContext
    ├── data/                     # Offline fallback fragrance catalog
    ├── screens/                  # Home, Shop, ProductDetail, Cart, Checkout, Account, Orders, OrderTracking, Wishlist
    ├── services/                 # Axios client with AsyncStorage JWT refresh
    └── theme/                    # VELORA design tokens

velora-backend/                   # Java 21 + Spring Boot 3.4.3 + PostgreSQL + Flyway
└── src/main/
    ├── java/com/velora/
    │   ├── config/               # SecurityConfig, SeedUserInitializer
    │   ├── controller/           # Auth, Product, Cart, Order, Payment, Customer, Admin REST APIs
    │   ├── dto/                  # Validated Request/Response DTOs
    │   ├── entity/               # 17 JPA Entities
    │   ├── exception/            # GlobalExceptionHandler
    │   ├── mapper/               # EntityMapper
    │   ├── repository/           # Spring Data JPA Repositories
    │   ├── security/             # JwtTokenProvider, JwtAuthenticationFilter, RateLimitFilter
    │   └── service/              # Transactional Business Logic
    └── resources/
        ├── application.yml       # Environment-based configuration + .env import
        └── db/migration/         # Flyway SQL Migrations (V1__init_schema.sql, V2__seed_data.sql)
```

---

## REST API Overview

| Module | Endpoints |
| :--- | :--- |
| **Auth** | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/refresh`, `POST /api/auth/logout`, `GET /api/auth/me` |
| **Catalog** | `GET /api/products`, `GET /api/products/featured`, `GET /api/products/slug/{slug}`, `GET /api/products/search`, `GET /api/categories` |
| **Cart** | `GET /api/cart`, `POST /api/cart/items`, `PUT /api/cart/items/{id}`, `DELETE /api/cart/items/{id}`, `POST /api/cart/coupon` |
| **Orders & Payments** | `POST /api/orders`, `GET /api/orders/my-orders`, `GET /api/orders/track/{orderNumber}`, `POST /api/payments/create`, `POST /api/payments/verify` |
| **Customer** | `GET /api/wishlist`, `POST /api/wishlist/{productId}`, `GET/POST/DELETE /api/addresses`, `POST /api/pincode/check`, `POST /api/newsletter/subscribe` |
| **Admin (`ROLE_ADMIN`)** | `GET /api/admin/dashboard`, `GET/PUT /api/admin/orders`, `POST/PUT/DELETE /api/admin/products`, `GET/PUT /api/admin/customers`, `GET/POST /api/admin/coupons`, `GET/PUT /api/admin/reviews` |

---

## Quick Start

### 1. PostgreSQL Database
Create a database named `velora_db`:
```sql
CREATE DATABASE velora_db;
```
Flyway automatically runs `V1__init_schema.sql` and `V2__seed_data.sql` on startup.

### 2. Backend (`velora-backend`)
```bash
cd velora-backend
cp .env.example .env
# Edit .env with your DB_PASSWORD, JWT_SECRET, and optional Razorpay/Cloudinary keys
mvn spring-boot:run
```
Backend runs on `http://localhost:8080`.

### 3. Frontend (`velora-frontend`)
```bash
cd velora-frontend
cp .env.example .env
npm install
npm run dev
```
Storefront runs on `http://localhost:5173`.

### 4. Mobile App (`velora-mobile` — React Native / Expo)
```bash
cd velora-mobile
cp .env.example .env
# Set EXPO_PUBLIC_API_BASE_URL to your backend URL (LAN IP for Expo Go or https://... for production)
npm install
npm start
```
To build an installable Android `.apk` with Expo EAS:
```bash
npm install -g eas-cli
eas login
eas build -p android --profile preview
```

### 5. Cloud Deployment
- **Frontend (Cloudflare Workers Static Assets):** Configured via [wrangler.jsonc](wrangler.jsonc) (`npm --prefix velora-frontend ci && npm --prefix velora-frontend run build`).
- **Backend + PostgreSQL (1-Click Render Blueprint):** Configured via [render.yaml](render.yaml) and [velora-backend/Dockerfile](velora-backend/Dockerfile).

---

## Development Seed Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin (`ROLE_ADMIN`)** | `admin@velora.in` | `Velora@2026` |
| **Customer (`ROLE_USER`)** | `demo@velora.in` | `Velora@2026` |

Sample Promo Codes: `VELORA10` (10% off above ₹999), `FIRST15` (15% off above ₹1,499), `SCENT250` (₹250 off above ₹1,999).

---

## Author

Designed & crafted by **Ritik Jagnit** ([@ritikjagnit](https://github.com/ritikjagnit)).

---

## Keywords & GitHub Topics
`ecommerce` `react` `react-native` `expo` `android-apk` `vite` `tailwindcss` `framer-motion` `gsap` `lenis` `spring-boot` `java-21` `postgresql` `flyway` `jwt-authentication` `razorpay` `cloudinary` `cloudflare-workers` `d2c-ecommerce` `luxury-perfume` `full-stack-ecommerce` `admin-dashboard` `rest-api`
