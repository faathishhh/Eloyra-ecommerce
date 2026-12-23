import { Link, useLocation, Navigate } from "react-router-dom";

import {
  CheckCircle2,
  Package,
  ShoppingBag,
  MapPin,
  ArrowRight,
  Wallet,
  Truck,
  Clock,
} from "lucide-react";

import Navbar from "../../components/Navbar";

interface OrderAddress {
  full_name?: string;
  address_line?: string;
  city?: string;
  state?: string;
  pincode?: string;
  country?: string;
  phone?: string;
}

interface OrderItem {
  id: number | string;
  product_name?: string;
  colour?: string | null;
  size?: string | null;
  quantity?: number | string;
  line_total?: number | string;
}

interface Order {
  id: number | string;
  address_details?: OrderAddress;
  order_items?: OrderItem[];
  status?: string;
  total_amount?: number | string;
}

interface OrderConfirmationState {
  order?: Order;
  paymentMethod?: string;
}

function OrderConfirmation() {
  const location = useLocation();

  const state = location.state as OrderConfirmationState | null;
  const order = state?.order;
  const paymentMethod = state?.paymentMethod || "COD";

  if (!order) {
    return <Navigate to="/products" replace />;
  }

  const address = order.address_details || {};
  const items = order.order_items || [];
  const orderStatus = order.status || "Pending";

  const formatAmount = (amount: number | string | undefined) =>
    Number(amount || 0).toFixed(2);

  return (
    <div className="min-h-screen bg-[#f8faf8]">
      <Navbar />

      <main className="mx-auto max-w-3xl px-5 py-14 sm:px-8">
        <div className="rounded-3xl border border-[#dfe5d6] bg-white p-7 text-center shadow-sm sm:p-12">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#f4efe4]">
            <CheckCircle2 size={44} className="text-[#1f5c46]" />
          </div>

          <p className="mt-7 text-xs font-bold uppercase tracking-[0.25em] text-[#1f5c46]">
            ELYORA / ORDER CONFIRMED
          </p>

          <h1 className="mt-3 font-serif text-4xl text-[#10261f]">
            Thank you for your order!
          </h1>

          <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-gray-500">
            Your order has been placed successfully. We appreciate you choosing
            ELYORA.
          </p>

          <div className="mt-9 rounded-2xl bg-[#f4efe4] p-6">
            <p className="text-sm text-gray-500">Order number</p>

            <h2 className="mt-2 text-3xl font-bold text-[#10261f]">
              #{order.id}
            </h2>

            <div className="mt-6 grid grid-cols-2 gap-5">
              <div>
                <p className="text-xs text-gray-500">Order status</p>

                <p className="mt-2 inline-flex items-center gap-1.5 font-semibold capitalize text-[#1f5c46]">
                  <Clock size={15} />
                  {orderStatus}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Total amount</p>

                <p className="mt-2 font-bold text-[#10261f]">
                  ₹{formatAmount(order.total_amount)}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-2xl border border-[#dfe5d6] p-5 text-left">
            <h3 className="flex items-center gap-2 font-bold text-[#10261f]">
              <Wallet size={19} className="text-[#1f5c46]" />
              Payment details
            </h3>

            <div className="mt-4 flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f4efe4] text-[#1f5c46]">
                <Truck size={22} />
              </div>

              <div>
                <p className="font-semibold text-[#10261f]">
                  {paymentMethod === "COD" ? "Cash on Delivery" : paymentMethod}
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  {paymentMethod === "COD"
                    ? "Selected payment preference: Pay when your order arrives."
                    : "Selected payment preference."}
                </p>
              </div>
            </div>

            <p className="mt-4 rounded-lg bg-[#f8faf8] p-3 text-xs leading-5 text-gray-500">
              Payment registration and payment status are managed separately by
              the backend. This page displays your selected payment preference.
            </p>
          </div>

          <div className="mt-8 text-left">
            <h3 className="flex items-center gap-2 font-bold text-[#10261f]">
              <Package size={19} className="text-[#1f5c46]" />
              Ordered items
            </h3>

            <div className="mt-4 divide-y divide-gray-100 rounded-xl border border-gray-100 px-4">
              {items.length > 0 ? (
                items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-4 py-4"
                  >
                    <div>
                      <p className="font-semibold text-[#10261f]">
                        {item.product_name}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {[item.colour, item.size].filter(Boolean).join(" / ")}
                        {" · "}Qty: {item.quantity}
                      </p>
                    </div>

                    <p className="shrink-0 font-semibold text-[#10261f]">
                      ₹{formatAmount(item.line_total)}
                    </p>
                  </div>
                ))
              ) : (
                <p className="py-5 text-center text-sm text-gray-500">
                  Order item details are unavailable.
                </p>
              )}
            </div>
          </div>

          <div className="mt-8 text-left">
            <h3 className="flex items-center gap-2 font-bold text-[#10261f]">
              <MapPin size={19} className="text-[#1f5c46]" />
              Delivery address
            </h3>

            <div className="mt-4 rounded-xl border border-gray-100 p-4 text-sm leading-6 text-gray-600">
              <p className="font-semibold text-[#10261f]">
                {address.full_name || "Customer"}
              </p>

              <p>{address.address_line}</p>

              <p>
                {[address.city, address.state, address.pincode]
                  .filter(Boolean)
                  .join(", ")}
              </p>

              <p>{address.country}</p>

              {address.phone && <p>Phone: {address.phone}</p>}
            </div>
          </div>

          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to="/products"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#10261f] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#1f5c46]"
            >
              <ShoppingBag size={17} />
              Continue shopping
              <ArrowRight size={16} />
            </Link>

            <Link
              to="/my-orders"
              className="inline-flex items-center justify-center rounded-full border border-[#1f5c46] px-7 py-3.5 text-sm font-semibold text-[#1f5c46] transition hover:bg-[#f4efe4]"
            >
              View my orders
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

export default OrderConfirmation;