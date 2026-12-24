# ELYORA – Premium E-Commerce Web Application

A modern, responsive full-stack e-commerce application built with **React 19, TypeScript, Vite, Tailwind CSS v4 and Django REST Framework**.

ELYORA provides a premium online shopping experience with customer authentication, product browsing, cart and wishlist management, checkout, order tracking and a dedicated admin dashboard.

**Repository:** [Eloyra-ecommerce](https://github.com/faathishhh/Eloyra-ecommerce)

---

## Project Overview

ELYORA is a full-stack e-commerce application with a React and TypeScript frontend connected to a Django REST Framework backend.

The application includes two major interfaces:

- **Customer interface:** Shopping, authentication, profile, cart, wishlist, checkout and order management.
- **Admin interface:** Dashboard, product, category, inventory, order, customer, payment, coupon, shipment and contact-message management.

The frontend uses a feature-based architecture with dedicated API services, TypeScript types and reusable TanStack Query hooks.

## Technology Stack

### Frontend

- React 19
- TypeScript
- Vite
- Tailwind CSS v4
- React Router DOM
- Axios
- TanStack Query
- TanStack Query Devtools
- React Hook Form
- Zod
- Framer Motion
- Lucide React
- React Hot Toast
- Base UI and Radix UI

### Backend

- Python
- Django
- Django REST Framework
- JWT Authentication

## Features

### Customer Interface

- Responsive home page
- Product browsing and category filtering
- Product details and variant selection
- Product search and filtering
- Shopping cart management
- Wishlist management
- Checkout and delivery address selection
- Order confirmation
- Order history and order details
- Customer registration and login
- OTP verification
- Forgot and reset password
- Customer profile management
- Contact page
- Shipment tracking

### Admin Dashboard

- Dashboard statistics
- Product management
- Category management
- Product attributes and attribute values
- Inventory and stock management
- Order management
- Customer management
- Coupon management
- Payment management
- Shipment management and tracking updates
- Contact-message management
- Search, filtering and status management

## Frontend Architecture

The frontend follows a feature-based service architecture.

### Architecture principles

- TypeScript for application-wide type safety
- Feature-organized service modules
- Centralized Axios instance
- Dedicated API functions
- Separate TypeScript types
- Reusable TanStack Query hooks
- Shared authentication context
- Protected customer and admin routes
- Form validation with React Hook Form and Zod
- Reusable components and UI elements

### Service layer

Each feature separates its API requests, types and query hooks.

```text
src/
├── api/
│   └── axios.ts
│
├── components/
│   ├── admin/
│   └── ui/
│
├── context/
│   └── AuthContext.tsx
│
├── pages/
│   ├── account/
│   ├── admin/
│   ├── auth/
│   └── shop/
│
├── service/
│   ├── address/
│   ├── admin/
│   │   ├── access/
│   │   ├── attributes/
│   │   ├── categories/
│   │   ├── contact/
│   │   ├── coupons/
│   │   ├── customers/
│   │   ├── dashboard/
│   │   ├── inventory/
│   │   ├── orders/
│   │   ├── payments/
│   │   ├── products/
│   │   └── shipments/
│   ├── auth/
│   ├── cart/
│   ├── category/
│   ├── checkout/
│   ├── contact/
│   ├── orders/
│   ├── product/
│   ├── review/
│   └── wishlist/
│
├── App.tsx
├── main.tsx
└── index.css
```

### Service module convention

A typical service feature contains:

```text
feature/
├── types.ts
├── featureApi.ts
└── useFeature.ts
```

- `types.ts` – TypeScript interfaces and types.
- `featureApi.ts` – Backend API functions using the shared Axios instance.
- `useFeature.ts` – TanStack Query hooks and server-state management.

Not every feature needs all three files.

## Design

ELYORA follows a premium, minimal and modern visual style.

| Colour | Hex |
|---|---|
| Deep Forest Green | `#092e2b` |
| Secondary Green | `#123b36` |
| Accent Teal | `#168675` |
| Mint | `#b8e3d5` |
| Background | `#f8faf8` |

The interface is designed for desktop, tablet and mobile devices.

---

## Installation and Setup

### Prerequisites

- Node.js and npm
- Python
- Git
- Visual Studio Code (recommended)

### 1. Clone the repository

```bash
git clone https://github.com/faathishhh/Eloyra-ecommerce.git
cd Eloyra-ecommerce
```

### 2. Start the Django backend

Open a terminal and navigate to the backend folder:

```powershell
cd "E COMMERCE"
```

Create and activate a virtual environment:

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
```

Install the backend dependencies using the backend's dependency file, if provided:

```powershell
pip install -r requirements.txt
```

Apply database migrations:

```powershell
python manage.py migrate
```

Start the development server:

```powershell
python manage.py runserver 0.0.0.0:8000
```

The backend will be available at:

```text
http://localhost:8000/
```

### 3. Start the React frontend

Open another terminal:

```powershell
cd ecommerce-frontend
```

Install frontend dependencies:

```bash
npm install
```

Start the Vite development server:

```bash
npm run dev
```

The frontend will be available at:

```text
http://localhost:5173/
```

### 4. Backend API configuration

The shared Axios instance uses:

```text
/api/
```

The Vite development proxy forwards API requests to the configured Django backend.

The current development configuration uses a Microsoft Dev Tunnel backend URL. For local development without a tunnel, configure the proxy target in `vite.config.ts` to:

```text
http://localhost:8000
```

Keep development and production API URLs appropriately configured for each environment.

---

## Development Commands

Run these commands from `ecommerce-frontend/`.

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Create production build |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |
| `npx tsc -b` | Run TypeScript project checks |

---

## Authentication and API Handling

ELYORA uses JWT-based authentication.

The frontend includes:

- Customer and admin login flows
- Access and refresh token handling
- Authorization headers through Axios interceptors
- Automatic token refresh and request retry
- Protected customer routes
- Separate admin permission verification
- Shared authentication context

Server data is managed using TanStack Query, while API functions are centralized in the feature-based service layer.

---

## Development Status

### Frontend

- React and TypeScript frontend implemented
- Feature-based service architecture established
- Customer-facing pages integrated
- Admin dashboard and management pages integrated
- Centralized Axios configuration
- Authentication and protected routing
- TanStack Query integration
- Form validation and notifications
- Responsive UI and animations

### Verification

The TypeScript project check has been run successfully:

```bash
npx tsc -b
```

Additional production-build, lint and end-to-end checks should be run before deployment.

### Future Improvements

- Complete end-to-end testing
- Verify payment workflows
- Test authentication and refresh-token scenarios
- Optimize performance
- Finalize production deployment configuration
- Continue accessibility and UI improvements

---

## Developer

**Project:** ELYORA – Premium E-Commerce Web Application

**Frontend:** React, TypeScript, Vite and Tailwind CSS

**Backend:** Django and Django REST Framework

**GitHub:** https://github.com/faathishhh/Eloyra-ecommerce

---

*ELYORA – Discover More. Shop Better.*

Built with a focus on premium design, responsive user experience, maintainable architecture and reliable API integration.