# ELYORA – Premium E-Commerce Web Application

A modern, responsive e-commerce frontend built with React and Vite, designed to deliver a premium and seamless online shopping experience.

## Project Overview

ELYORA is an e-commerce web application developed as a frontend project integrated with a Django REST Framework backend.

The application aims to provide customers with an easy shopping experience, including account registration, authentication, product browsing, cart management, wishlist, checkout, and order tracking.

## Technology Stack

### Frontend
- React.js
- Vite
- Tailwind CSS v4
- React Router DOM
- Axios
- Lucide React
- React Hot Toast
- Framer Motion

### Backend
- Python
- Django 6.0.1
- Django REST Framework
- JWT Authentication

## Design

ELYORA follows a premium and minimal e-commerce design.

**Brand colour palette:**
- Deep Forest Green: `#092e2b`
- Secondary Green: `#123b36`
- Accent Teal: `#168675`
- Mint: `#b8e3d5`
- Background: `#f8faf8`

The interface is designed to be responsive and user-friendly across different screen sizes.

## Current Features

- Responsive authentication layout
- User registration interface
- User login interface
- Password visibility toggle
- Client-side password confirmation validation
- Axios API configuration
- JWT access-token attachment to API requests
- Modular React component structure
- React Router configuration

## Project Structure

```text
src/
├── api/
│   └── axios.js
├── assets/
├── components/
│   └── AuthLayout.jsx
├── context/
│   └── AuthContext.jsx
├── layouts/
├── pages/
│   ├── auth/
│   │   ├── Login.jsx
│   │   └── Register.jsx
│   ├── shop/
│   ├── cart/
│   ├── orders/
│   └── admin/
├── routes/
├── App.jsx
├── index.css
└── main.jsx

public/
package.json
vite.config.js
README.md
```

## Backend API Integration

The frontend communicates with the Django backend through Axios.

### Authentication Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/register/` | Register a customer |
| POST | `/login/` | Customer login |
| POST | `/token/refresh/` | Refresh access token |
| POST | `/forgot-password/` | Request password reset |
| POST | `/verify-otp/` | Verify OTP |
| POST | `/reset-password/` | Reset password |

### Other API Modules

- Products and categories
- Product images and variants
- Inventory management
- Shopping carts and cart items
- Wishlists
- Customer addresses
- Orders and order items
- Payments and transactions
- Shipments and tracking
- Coupons and reviews
- Admin dashboard and user management

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Navigate to the project

```bash
cd ecommerce-frontend
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure the backend proxy

Update the proxy target in `vite.config.js` with your active Django backend URL.

Example:

```javascript
proxy: {
  "/api": {
    target: "YOUR_BACKEND_BASE_URL",
    changeOrigin: true,
    secure: true,
    rewrite: (path) => path.replace(/^\/api/, ""),
  },
}
```

### 5. Start the development server

```bash
npm run dev
```

The frontend will normally be available at:

```text
http://localhost:5173/
```

## Authentication

The application uses JWT authentication.

After successful login, the backend returns access and refresh tokens. The frontend stores these tokens in local storage and attaches the access token to authenticated API requests.

## Development Status

**Completed:**
- React and Vite project setup
- Tailwind CSS configuration
- Shared authentication layout
- Registration page UI
- Login page UI
- Basic Axios configuration
- Authentication context
- Registration API tested successfully

**In Progress:**
- Login API verification
- Stable frontend-backend connection
- Automatic token refresh
- Protected routes
- Product and category integration
- Cart and wishlist integration
- Checkout and order management
- Payment and shipment integration
- Admin dashboard integration

## Future Enhancements

- Complete product browsing and filtering
- Product details and variant selection
- Shopping cart and wishlist functionality
- Secure checkout
- Online payment integration
- Order history and tracking
- Customer profile management
- Admin dashboard and management features

## Developer

**Project:** ELYORA – E-Commerce Web Application

**Frontend:** React.js + Vite

**Backend:** Django REST Framework

---

*Developed as an e-commerce application with a focus on premium design, responsive user experience, and REST API integration.*
