
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import type { AxiosResponse } from "axios";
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

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface OrderItem {
  id: number | string;
  product_image?: string | null;
  product_name?: string | null;
  colour?: string | null;
  size?: string | null;
  sku?: string | null;
  quantity?: number | string | null;
  price?: number | string | null;
  line_total?: number | string | null;
}

interface Address {
  full_name?: string | null;
  phone?: string | null;
  address_line?: string | null;
  city?: string | null;
  state?: string | null;
  pincode?: string | null;
  country?: string | null;
}

interface Payment {
  payment_method?: string | null;
  payment_status?: string | null;
}

interface Order {
  id: number | string;
  status?: string | null;
  order_date?: string | null;
  total_amount?: number | string | null;
  order_items?: OrderItem[];
  address_details?: Address | null;
  payment?: Payment | null;
  payment_method?: string | null;
}

type ApiList<T> = T[] | { results?: T[] };

const getList = <T,>(response: AxiosResponse<ApiList<T>>): T[] =>
  Array.isArray(response.data) ? response.data : response.data.results || [];

const fetchOrders = async (): Promise<Order[]> => {
  const response = await API.get<ApiList<Order>>("orders/");
  return getList(response);
};

const formatDate = (date?: string | null): string => {
  if (!date) return "Date unavailable";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatPrice = (amount?: number | string | null): string =>
  Number(amount || 0).toFixed(2);

const getImageUrl = (image?: string | null): string | null => {
  if (!image) return null;
  if (image.startsWith("http")) return image;

  const baseURL = API.defaults.baseURL || "";
  return `${baseURL.replace(/\/api\/?$/, "")}${image}`;
};

function MyOrders() {
  const {
    data: orders = [],
    isPending: loading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ["my-orders"],
    queryFn: fetchOrders,
    staleTime: 1000 * 60 * 2,
  });

  useEffect(() => {
    if (isError) {
      console.error("Orders error:", error);
      toast.error("Unable to load your orders.");
    }
  }, [isError, error]);

  const getStatusStyle = (status?: string | null): string => {
    const value = String(status || "").toLowerCase();

    if (value === "delivered") {
      return "bg-green-50 text-green-700 border-green-100";
    }
    if (value === "cancelled") {
      return "bg-red-50 text-red-600 border-red-100";
    }
    if (value === "shipped") {
      return "bg-blue-50 text-blue-700 border-blue-100";
    }
    if (value === "pending") {
      return "bg-amber-50 text-amber-700 border-amber-100";
    }

    return "bg-gray-100 text-gray-600 border-gray-200";
  };

  const getPaymentLabel = (method?: string | null): string => {
    if (method === "COD") return "Cash on Delivery";
    if (method === "UPI") return "UPI";

    return method || "Not available";
  };

  return (
    <div className="min-h-screen bg-[#f8faf8]">
      <Navbar />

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
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-[#10261f]">Order history</h2>
            <p className="mt-1 text-sm text-gray-500">
              {orders.length} {orders.length === 1 ? "order" : "orders"} found
            </p>
          </div>

          <Button
            asChild
            className="rounded-full bg-[#10261f] px-5 py-6 text-white hover:bg-[#1f5c46]"
          >
            <Link to="/products">
              <ShoppingBag size={17} />
              Shop now
            </Link>
          </Button>
        </div>

        {loading ? (
          <div className="flex min-h-[40vh] flex-col items-center justify-center">
            <LoaderCircle size={35} className="animate-spin text-[#1f5c46]" />
            <p className="mt-4 text-sm text-gray-500">Loading your orders...</p>
          </div>
        ) : isError ? (
          <Card className="rounded-3xl border-[#dfe5d6] bg-white py-16 text-center shadow-none">
            <CardContent>
              <Package size={45} className="mx-auto text-[#1f5c46]" />
              <h2 className="mt-5 font-serif text-3xl text-[#10261f]">
                Unable to load orders
              </h2>
              <p className="mt-3 text-sm text-gray-500">
                Something went wrong. Please try again.
              </p>
              <Button
                onClick={() => refetch()}
                disabled={isFetching}
                className="mt-7 rounded-full bg-[#10261f] px-7 text-white hover:bg-[#1f5c46]"
              >
                {isFetching && <LoaderCircle className="animate-spin" size={17} />}
                {isFetching ? "Loading..." : "Try again"}
              </Button>
            </CardContent>
          </Card>
        ) : orders.length === 0 ? (
          <Card className="rounded-3xl border-[#dfe5d6] bg-white py-16 text-center shadow-none">
            <CardContent>
              <Package size={45} className="mx-auto text-[#1f5c46]" />
              <h2 className="mt-5 font-serif text-3xl text-[#10261f]">
                No orders yet
              </h2>
              <p className="mt-3 text-sm text-gray-500">
                Your purchases will appear here once you place an order.
              </p>
              <Button
                asChild
                className="mt-7 rounded-full bg-[#10261f] px-7 text-white hover:bg-[#1f5c46]"
              >
                <Link to="/products">
                  Explore products
                  <ArrowRight size={17} />
                </Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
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
              ].filter((part): part is string => Boolean(part));

              const hasAddress =
                addressParts.length > 0 || address.full_name || address.phone;

              const payment = order.payment || null;
              const paymentMethod =
                payment?.payment_method || order.payment_method || null;
              const paymentStatus = payment?.payment_status || null;

              return (
                <Card
                  key={order.id}
                  className="overflow-hidden rounded-2xl border-[#dfe5d6] bg-white py-0 shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 p-5 sm:p-6">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                        Order number
                      </p>
                      <h3 className="mt-1 text-lg font-bold text-[#10261f]">
                        #{order.id}
                      </h3>
                    </div>

                    <Badge
                      className={`rounded-full border px-4 py-2 text-xs font-bold capitalize shadow-none ${getStatusStyle(order.status)}`}
                    >
                      {order.status || "Pending"}
                    </Badge>
                  </div>

                  <CardContent className="p-5 sm:p-6">
                    <div className="grid gap-5 border-b border-gray-100 pb-6 sm:grid-cols-2">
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

                    <div className="pt-6">
                      <h4 className="mb-5 flex items-center gap-2 text-sm font-bold text-[#10261f]">
                        <PackageCheck size={18} className="text-[#1f5c46]" />
                        Purchased products
                      </h4>

                      {items.length > 0 ? (
                        <div className="space-y-4">
                          {items.map((item) => {
                            const imageUrl = getImageUrl(item.product_image);

                            return (
                              <div
                                key={item.id}
                                className="flex flex-wrap items-center gap-4 rounded-xl bg-[#f7faf7] p-4"
                              >
                                <div className="flex h-24 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#f4efe4]">
                                  {imageUrl ? (
                                    <img
                                      src={imageUrl}
                                      alt={item.product_name || "Product"}
                                      className="h-full w-full object-cover"
                                      onError={(event) => {
                                        event.currentTarget.style.display = "none";
                                      }}
                                    />
                                  ) : (
                                    <ShoppingBag
                                      size={25}
                                      className="text-[#1f5c46]"
                                    />
                                  )}
                                </div>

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

                                <div className="text-right">
                                  <p className="text-xs text-gray-400">Item total</p>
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
                            );
                          })}
                        </div>
                      ) : (
                        <p className="text-sm text-gray-500">
                          No item details available.
                        </p>
                      )}
                    </div>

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

                    <div className="mt-6 flex justify-end">
                      <Button
                        asChild
                        className="rounded-full bg-[#10261f] px-6 text-white hover:bg-[#1f5c46]"
                      >
                        <Link to={`/my-orders/${order.id}`}>
                          <Eye size={17} />
                          View Order Details
                          <ArrowRight size={16} />
                        </Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

export default MyOrders;
