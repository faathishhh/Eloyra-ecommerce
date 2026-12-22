# ELYORA – Premium E-Commerce Web Application

A modern, responsive full-stack e-commerce application built with React, Vite, and Django REST Framework, designed to deliver a premium and seamless online shopping experience.

## Project Overview

ELYORA is a full-stack e-commerce web application with a React-based frontend integrated with a Django REST Framework backend.

The application provides customers with a complete shopping experience, including account registration, authentication, product browsing, cart management, wishlist, checkout, order management, and shipment tracking.

It also includes an admin interface for managing products, orders, customers, and shipments.

## Technology Stack

### Frontend

- React.js
- Vite
- JavaScript
- Tailwind CSS v4
- React Router DOM
- Axios
- TanStack Query
- React Hook Form
- Zod
- shadcn/ui
- Lucide React
- React Hot Toast
- Framer Motion

### Backend

- Python
- Django 6.0.1
- Django REST Framework
- JWT Authentication

## Design

ELYORA follows a premium, minimal, and modern e-commerce design.

**Brand colour palette:**

- Deep Forest Green: `#092e2b`
- Secondary Green: `#123b36`
- Accent Teal: `#168675`
- Mint: `#b8e3d5`
- Background: `#f8faf8`

The interface is responsive and designed to provide a consistent user experience across desktop, tablet, and mobile devices.

## Features

### Customer Interface

- Responsive home page
- Product browsing and category filtering
- Product details and variant selection
- Search and product filtering
- Shopping cart management
- Wishlist management
- Add-to-cart interactions
- Checkout and delivery address selection
- Order confirmation
- Order history and order details
- Customer authentication
- Registration and OTP verification
- Contact page
- Customer profile management

### Admin Dashboard

- Admin dashboard with statistics
- Order management
- Product management
- Customer management
- Shipment management
- Shipment tracking updates
- Search and status filtering

### Frontend Architecture

- Reusable React components
- Modular page structure
- Centralized Axios configuration
- JWT authentication handling
- Protected routes
- Server-state management with TanStack Query
- Form validation with React Hook Form and Zod
- Reusable UI components with shadcn/ui
- Responsive layouts and animations
- Toast notifications

## Project Structure

```text
ELYORA/
├── E COMMERCE/
│   └── Django backend
│
├── ecommerce-frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── assets/
│   │   ├── components/
│   │   │   └── ui/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   │   ├── auth/
│   │   │   ├── shop/
│   │   │   ├── cart/
│   │   │   ├── orders/
│   │   │   └── admin/
│   │   ├── routes/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

## Backend API Integration

The frontend communicates with the Django REST Framework backend using Axios.

The integrated API modules include:

- Authentication and user management
- Products and categories
- Product images and variants
- Inventory management
- Shopping carts and cart items
- Wishlists
- Customer addresses
- Orders and order items
- Payments and transactions
- Shipments and shipment tracking
- Coupons and reviews
- Admin dashboard and management

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Navigate to the frontend

```bash
cd ecommerce-frontend
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure the backend connection

Configure the Django backend proxy in `vite.config.js` according to your development environment.

### 5. Start the development server

```bash
npm run dev
```

The frontend will normally be available at:

```text
http://localhost:5173/
```

## Authentication

ELYORA uses JWT-based authentication.

The frontend communicates with the backend authentication endpoints, handles access and refresh tokens, and attaches the access token to authenticated API requests.

Protected pages are managed through the application's authentication and routing structure.

## Development Status

**Frontend:**

- Main customer-facing pages implemented
- Authentication interfaces integrated
- Product and category pages implemented
- Cart and wishlist functionality integrated
- Checkout and order-related interfaces implemented
- Admin dashboard pages implemented
- TanStack Query integration
- React Hook Form and Zod validation
- Reusable shadcn/ui components

**Backend Integration:**

The frontend API integration is implemented across the major application modules. Final end-to-end verification and resolution of remaining backend-dependent issues are ongoing with the backend developer.

## Future Enhancements

- Complete end-to-end testing
- Finalize payment integration
- Verify all authentication and token-refresh flows
- Improve performance and loading states
- Complete deployment configuration
- Additional UI and user experience improvements

## Developer

**Project:** ELYORA – Premium E-Commerce Web Application

**Frontend:** React.js + Vite

**Backend:** Django REST Framework

**GitHub:** https://github.com/faathishhh/Elyora

---

_ELYORA – Discover More. Shop Better._

Developed with a focus on premium design, responsive user experience, reusable architecture, and
 REST API integration.
