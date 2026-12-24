
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { MotionConfig } from "framer-motion";

import ScrollToTop from "./components/ScrollToTop";
import RequireAdmin from "./components/RequireAdmin";
import RequireAuth from "./components/RequireAuth";
import PageMotion from "./components/PageMotion";
import { AuthProvider } from "./context/AuthContext";

import AdminLayout from "./components/admin/AdminLayout";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ForgotPassword from "./pages/auth/ForgotPassword";
import VerifyOTP from "./pages/auth/VerifyOTP";
import ResetPassword from "./pages/auth/ResetPassword";

import Orders from "./pages/admin/Orders";
import ProductsManagement from "./pages/admin/ProductsManagement";
import ShipmentManagement from "./pages/admin/ShipmentManagement";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminSettings from "./pages/admin/AdminSettings";
import CustomersManagement from "./pages/admin/CustomersManagement";
import CouponManagement from "./pages/admin/CouponManagement";
import InventoryManagement from "./pages/admin/InventoryManagement";
import AttributesManagement from "./pages/admin/AttributesManagement";
import CategoriesManagement from "./pages/admin/CategoriesManagement";
import PaymentManagement from "./pages/admin/PaymentManagement";
import ContactMessages from "./pages/admin/ContactMessages";

import Home from "./pages/shop/Home";
import Products from "./pages/shop/Products";
import ProductDetails from "./pages/shop/ProductDetails";
import Cart from "./pages/shop/Cart";
import Wishlist from "./pages/shop/Wishlist";
import Categories from "./pages/shop/Categories";
import Contact from "./pages/shop/Contact";
import Checkout from "./pages/shop/Checkout";
import OrderConfirmation from "./pages/shop/OrderConfirmation";

import Profile from "./pages/account/Profile";
import MyOrders from "./pages/account/MyOrders";
import OrderDetails from "./pages/account/OrderDetails";

function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />

      <MotionConfig reducedMotion="user">
        <AuthProvider>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: {
                background: "#10261f",
                color: "#ffffff",
                borderRadius: "12px",
                padding: "14px 18px",
                fontSize: "14px",
              },
              success: {
                iconTheme: {
                  primary: "#b8e3d5",
                  secondary: "#10261f",
                },
              },
            }}
          />

          <PageMotion />

          <Routes>
            <Route element={<RequireAuth />}>
              <Route element={<RequireAdmin />}>
                <Route path="/admin" element={<AdminLayout />}>
                  <Route index element={<AdminDashboard />} />
                  <Route path="orders" element={<Orders />} />
                  <Route path="products" element={<ProductsManagement />} />
                  <Route path="inventory" element={<InventoryManagement />} />
                  <Route path="coupons" element={<CouponManagement />} />
                  <Route path="customers" element={<CustomersManagement />} />
                  <Route path="shipments" element={<ShipmentManagement />} />
                  <Route path="payments" element={<PaymentManagement />} />
                  <Route path="contact-messages" element={<ContactMessages />} />
                  <Route path="attributes" element={<AttributesManagement />} />
                  <Route path="categories" element={<CategoriesManagement />} />
                  <Route path="settings" element={<AdminSettings />} />
                </Route>
              </Route>

              <Route path="/" element={<Home />} />
              <Route path="/products" element={<Products />} />
              <Route path="/products/:id" element={<ProductDetails />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/wishlist" element={<Wishlist />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/order-confirmation" element={<OrderConfirmation />} />
              <Route path="/my-orders" element={<MyOrders />} />
              <Route path="/my-orders/:id" element={<OrderDetails />} />
              <Route path="/categories" element={<Categories />} />
              <Route path="/contact" element={<Contact />} />
            </Route>

            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/verify-otp" element={<VerifyOTP />} />
            <Route path="/reset-password" element={<ResetPassword />} />
          </Routes>
        </AuthProvider>
      </MotionConfig>
    </BrowserRouter>
  );
}

export default App;
