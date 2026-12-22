import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import {
  Package,
  ShoppingBag,
  ArrowRight,
  LoaderCircle,
  CalendarDays,
  MapPin,
  Receipt,
  Eye,
  PackageCheck,
  Phone,
  Wallet,
  Truck,
} from "lucide-react";

import Navbar from "../../components/Navbar";
import API from "../../api/axios";

const getList = (response) =>
  Array.isArray(response.data) ? response.data : response.data?.results || [];

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatPrice = (amount) => Number(amount || 0).toFixed(2);

const getImageUrl = (image) => {
  if (!image) return null;

  if (image.startsWith("http")) return image;

  const baseURL = API.defaults.baseURL;

  return `${baseURL.replace(/\/api\/?$/, "")}${image}`;
};

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await API.get("orders/");
        setOrders(getList(response));
      } catch (error) {
        console.error("Orders error:", error.response?.data || error);
        toast.error("Unable to load your orders.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const getStatusStyle = (status) => {
    const value = String(status || "").toLowerCase();

    if (value === "delivered") {
      return "bg-green-50 text-green-700";
    }

    if (value === "cancelled") {
      return "bg-red-50 text-red-600";
    }

    if (value === "shipped") {
      return "bg-blue-50 text-blue-700";
    }

    if (value === "pending") {
      return "bg-amber-50 text-amber-700";
    }

    return "bg-gray-100 text-gray-600";
  };

  const getPaymentLabel = (method) => {
    if (method === "COD") return "Cash on Delivery";
    if (method === "UPI") return "UPI";

    return method || "Not available";
  };

  return (
    <div className="min-h-screen bg-[#f8faf8]">
      <Navbar />

      {/* Hero */}
      <section className="bg-[#10261f]">
        <div className="mx-auto max-w-7xl px-6 py-12 md:px-12 lg:px-20">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#b8e3d5]">
            ELYORA / MY ACCOUNT
          </p>

          <h1 className="mt-4 font-serif text-4xl text-white md:text-5xl">
            My Orders
            <span className="text-[#b8e3d5]">.</span>
          </h1>

          <p className="mt-4 text-sm text-white/60">
            Keep track of your purchases and delivery details.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-6 py-12 md:px-12 lg:px-20">
        {/* Heading */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-[#10261f]">Order history</h2>

            <p className="mt-1 text-sm text-gray-500">
              {orders.length} {orders.length === 1 ? "order" : "orders"} found
            </p>
          </div>

          <Link
            to="/products"
            className="inline-flex items-center gap-2 rounded-full bg-[#10261f] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1f5c46]"
          >
            <ShoppingBag size={17} />
            Shop now
          </Link>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="flex min-h-[40vh] flex-col items-center justify-center">
            <LoaderCircle size={35} className="animate-spin text-[#1f5c46]" />

            <p className="mt-4 text-sm text-gray-500">Loading your orders...</p>
          </div>
        ) : orders.length === 0 ? (
          /* Empty State */
          <div className="rounded-3xl border border-[#dfe5d6] bg-white px-6 py-16 text-center">
            <Package size={45} className="mx-auto text-[#1f5c46]" />

            <h2 className="mt-5 font-serif text-3xl text-[#10261f]">
              No orders yet
            </h2>

            <p className="mt-3 text-sm text-gray-500">
              Your purchases will appear here once you place an order.
            </p>

            <Link
              to="/products"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#10261f] px-7 py-3 text-sm font-semibold text-white hover:bg-[#1f5c46]"
            >
              Explore products
              <ArrowRight size={17} />
            </Link>
          </div>
        ) : (
          /* Orders */
          <div className="space-y-6">
            {orders.map((order) => {
              const items = order.order_items || [];
              const address = order.address_details || {};

              const addressParts = [
                address.address_line,
                address.city,
                address.state,
                address.pincode,
                address.country,
              ].filter(Boolean);

              const hasAddress =
                addressParts.length > 0 || address.full_name || address.phone;

              // Only display payment details supplied by the API.
              const payment = order.payment || null;
              const paymentMethod =
                payment?.payment_method || order.payment_method || null;

              const paymentStatus = payment?.payment_status || null;

              return (
                <article
                  key={order.id}
                  className="overflow-hidden rounded-2xl border border-[#dfe5d6] bg-white shadow-sm"
                >
                  {/* Order Header */}
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 p-5 sm:p-6">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                        Order number
                      </p>

                      <h3 className="mt-1 text-lg font-bold text-[#10261f]">
                        #{order.id}
                      </h3>
                    </div>

                    <span
                      className={`rounded-full px-4 py-2 text-xs font-bold capitalize ${getStatusStyle(order.status)}`}
                    >
                      {order.status || "Pending"}
                    </span>
                  </div>

                  {/* Order Summary */}
                  <div className="grid gap-5 border-b border-gray-100 p-5 sm:grid-cols-2 sm:p-6">
                    <div className="flex items-center gap-3">
                      <CalendarDays size={20} className="text-[#1f5c46]" />

                      <div>
                        <p className="text-xs text-gray-400">Order date</p>

                        <p className="mt-1 text-sm font-semibold text-[#10261f]">
                          {formatDate(order.order_date)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <Receipt size={20} className="text-[#1f5c46]" />

                      <div>
                        <p className="text-xs text-gray-400">Total amount</p>

                        <p className="mt-1 text-sm font-bold text-[#10261f]">
                          ₹{formatPrice(order.total_amount)}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Purchased Products */}
                  <div className="p-5 sm:p-6">
                    <h4 className="mb-5 flex items-center gap-2 text-sm font-bold text-[#10261f]">
                      <PackageCheck size={18} className="text-[#1f5c46]" />
                      Purchased products
                    </h4>

                    {items.length > 0 ? (
                      <div className="space-y-4">
                        {items.map((item) => (
                          <div
                            key={item.id}
                            className="flex flex-wrap items-center gap-4 rounded-xl bg-[#f7faf7] p-4"
                          >
                            {/* Product Image */}
                            <div className="h-24 w-20 shrink-0 overflow-hidden rounded-lg bg-[#f4efe4]">
                              {item.product_image ? (
                                <img
                                  src={getImageUrl(item.product_image)}
                                  alt={item.product_name || "Product"}
                                  className="h-full w-full object-cover"
                                  onError={(e) => {
                                    e.currentTarget.style.display = "none";
                                  }}
                                />
                              ) : (
                                <div className="flex h-full items-center justify-center">
                                  <ShoppingBag
                                    size={25}
                                    className="text-[#1f5c46]"
                                  />
                                </div>
                              )}
                            </div>

                            {/* Product Details */}
                            <div className="min-w-0 flex-1">
                              <p className="font-semibold text-[#10261f]">
                                {item.product_name || "Product"}
                              </p>

                              <p className="mt-1 text-xs text-gray-500">
                                {[item.colour, item.size]
                                  .filter(Boolean)
                                  .join(" / ") || "Standard"}
                              </p>

                              {item.sku && (
                                <p className="mt-1 text-xs text-gray-400">
                                  SKU: {item.sku}
                                </p>
                              )}

                              <p className="mt-1 text-xs text-gray-500">
                                Quantity: {item.quantity || 0}
                              </p>
                            </div>

                            {/* Price */}
                            <div className="text-right">
                              <p className="text-xs text-gray-400">
                                Item total
                              </p>

                              <p className="mt-1 font-bold text-[#10261f]">
                                ₹
                                {formatPrice(
                                  item.line_total ??
                                    Number(item.price || 0) *
                                      Number(item.quantity || 0),
                                )}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-500">
                        No item details available.
                      </p>
                    )}

                    {/* Payment Details */}
                    <div className="mt-6 rounded-xl border border-[#dfe5d6] p-4">
                      <h4 className="flex items-center gap-2 text-sm font-bold text-[#10261f]">
                        <Wallet size={17} className="text-[#1f5c46]" />
                        Payment details
                      </h4>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <Truck size={17} className="text-[#1f5c46]" />

                          <span className="text-sm text-gray-600">
                            Payment method
                          </span>
                        </div>

                        <span className="text-sm font-semibold text-[#10261f]">
                          {getPaymentLabel(paymentMethod)}
                        </span>
                      </div>

                      {paymentStatus && (
                        <div className="mt-3 flex items-center justify-between gap-3">
                          <span className="text-sm text-gray-600">
                            Payment status
                          </span>

                          <span className="text-sm font-semibold capitalize text-[#1f5c46]">
                            {paymentStatus}
                          </span>
                        </div>
                      )}

                      {!paymentMethod && (
                        <p className="mt-2 text-xs text-gray-400">
                          Payment information is not available for this order.
                        </p>
                      )}
                    </div>

                    {/* Delivery Address */}
                    <div className="mt-6 rounded-xl border border-[#dfe5d6] p-4">
                      <h4 className="flex items-center gap-2 text-sm font-bold text-[#10261f]">
                        <MapPin size={17} className="text-[#1f5c46]" />
                        Delivery address
                      </h4>

                      {hasAddress ? (
                        <>
                          <p className="mt-3 text-sm font-semibold text-[#10261f]">
                            {address.full_name || "Customer"}
                          </p>

                          <p className="text-sm leading-6 text-gray-500">
                            {addressParts.join(", ")}
                          </p>

                          {address.phone && (
                            <p className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                              <Phone size={14} />
                              {address.phone}
                            </p>
                          )}
                        </>
                      ) : (
                        <p className="mt-3 text-sm text-gray-500">
                          Delivery address details are unavailable.
                        </p>
                      )}
                    </div>

                    {/* View Details */}
                    <div className="mt-6 flex justify-end">
                      <Link
                        to={`/my-orders/${order.id}`}
                        className="inline-flex items-center gap-2 rounded-full bg-[#10261f] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1f5c46]"
                      >
                        <Eye size={17} />
                        View Order Details
                        <ArrowRight size={16} />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

export default MyOrders;
