
import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  X,
  Search,
  Eye,
  ChevronDown,
  Clock,
  CheckCircle2,
  CircleDollarSign,
  Filter,
  RefreshCw,
  LoaderCircle,
  MapPin,
  CalendarDays,
  ShoppingBag,
} from "lucide-react";

import {
  useAdminOrders,
  useAdminOrderDetails,
  useUpdateAdminOrderStatus,
} from "../../service/admin/orders/useOrders";

import type {
  ApiOrder,
  Order,
  OrderAddress,
  OrderItem,
} from "../../service/admin/orders/types";

// =====================================
// CONSTANTS
// =====================================

const ORDER_STATUSES = [
  "pending",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
] as const;

// =====================================
// HELPERS
// =====================================

const formatCurrency = (
  amount: number | string | null | undefined,
): string =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));

const formatDate = (date: string | null | undefined): string => {
  if (!date) return "N/A";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "N/A";

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getStatusLabel = (status: string | null | undefined): string => {
  if (!status) return "Unknown";

  if (
    status.toLowerCase() === "processing" ||
    status.toLowerCase() === "confirmed"
  ) {
    return "Confirmed";
  }

  return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
};

const getStatusValue = (status: string): string => {
  return status.toLowerCase() === "confirmed"
    ? "processing"
    : status.toLowerCase();
};

const statusStyle: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700",
  confirmed: "bg-blue-50 text-blue-700",
  processing: "bg-violet-50 text-violet-700",
  shipped: "bg-indigo-50 text-indigo-700",
  delivered: "bg-emerald-50 text-emerald-700",
  cancelled: "bg-red-50 text-red-700",
};

const getAddress = (address?: OrderAddress | null): string => {
  if (!address) return "Address details unavailable";

  return [
    address.address_line,
    address.city,
    address.state,
    address.pincode,
    address.country,
  ]
    .filter(Boolean)
    .join(", ") || "Address details unavailable";
};

const normalizeOrder = (order: ApiOrder): Order => ({
  id: order.order_id,
  customer: order.customer_name || "Customer",
  email: order.customer_email || "N/A",
  date: formatDate(order.date),
  amount: Number(order.amount || 0),
  status: getStatusLabel(order.status),
  payment: order.payment
    ? getStatusLabel(order.payment)
    : "Not available",
  items: 0,
  address: "Open order details to view address",
  orderItems: [],
});

// =====================================
// MAIN COMPONENT
// =====================================

function Orders() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // =====================================
  // FETCH ORDERS
  // =====================================

  const {
    data: apiOrders = [],
    isPending: loading,
    isFetching: refreshing,
    isError,
    refetch,
  } = useAdminOrders();

  const orders = useMemo(
    () => apiOrders.map(normalizeOrder),
    [apiOrders],
  );

  // =====================================
  // FETCH SELECTED ORDER DETAILS
  // =====================================

  const {
    data: orderDetails,
    isPending: detailsLoading,
    isError: detailsError,
  } = useAdminOrderDetails(selectedOrder?.id ?? null);

  // =====================================
  // UPDATE ORDER STATUS
  // =====================================

  const statusMutation = useUpdateAdminOrderStatus();

  const handleStatusChange = (
    orderId: number | string,
    newStatus: string,
  ) => {
    const order = orders.find(
      (item) => String(item.id) === String(orderId),
    );

    if (!order) return;

    const currentStatus = getStatusValue(order.status);

    if (currentStatus === newStatus) return;

    statusMutation.mutate(
      {
        orderId,
        status: newStatus,
      },
      {
        onError: (error) => {
          const apiError = error as Error & {
            response?: {
              data?: {
                detail?: string;
                message?: string;
              };
            };
          };

          toast.error(
            apiError.response?.data?.detail ||
            apiError.response?.data?.message ||
            "Unable to update order status.",
          );
        },

        onSuccess: () => {
          const updatedStatus = getStatusLabel(newStatus);

          setSelectedOrder((current) =>
            current && String(current.id) === String(orderId)
              ? { ...current, status: updatedStatus }
              : current,
          );

          toast.success(
            `Order #${orderId} status updated to ${updatedStatus}.`,
          );
        },
      },
    );
  };

  // =====================================
  // FILTER ORDERS
  // =====================================

  const filteredOrders = useMemo(() => {
    const value = search.toLowerCase();

    return orders.filter((order) => {
      const matchesSearch =
        String(order.id).toLowerCase().includes(value) ||
        order.customer.toLowerCase().includes(value) ||
        order.email.toLowerCase().includes(value);

      const matchesStatus =
        statusFilter === "All" || order.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [orders, search, statusFilter]);

  // =====================================
  // STATISTICS
  // =====================================

  const stats = [
    {
      label: "Total Orders",
      value: orders.length,
      icon: ShoppingBag,
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: "Pending Orders",
      value: orders.filter((o) => o.status === "Pending").length,
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
    },
    {
      label: "Confirmed",
      value: orders.filter((o) => o.status === "Confirmed").length,
      icon: CircleDollarSign,
      color: "bg-violet-50 text-violet-600",
    },
    {
      label: "Delivered",
      value: orders.filter((o) => o.status === "Delivered").length,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
    },
  ];

  // =====================================
  // STATUS DROPDOWN
  // =====================================

  const StatusDropdown = ({ order }: { order: Order }) => (
    <div className="relative inline-block">
      <select
        value={getStatusValue(order.status)}
        disabled={statusMutation.isPending}
        onChange={(e) => handleStatusChange(order.id, e.target.value)}
        className={`appearance-none rounded-lg border border-slate-200 py-2 pl-3 pr-8 text-xs font-semibold outline-none transition focus:border-[#1f5c46] disabled:cursor-not-allowed disabled:opacity-50 ${statusStyle[order.status.toLowerCase()] ||
          "bg-slate-100 text-slate-600"
          }`}
      >
        {ORDER_STATUSES.map((status) => (
          <option key={status} value={status}>
            {getStatusLabel(status)}
          </option>
        ))}
      </select>

      {statusMutation.isPending ? (
        <LoaderCircle
          size={13}
          className="absolute right-2 top-1/2 -translate-y-1/2 animate-spin"
        />
      ) : (
        <ChevronDown
          size={13}
          className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2"
        />
      )}
    </div>
  );

  // =====================================
  // SELECTED ORDER DISPLAY DATA
  // =====================================

  const detailedAddress = orderDetails?.shipping_address;
  const detailedItems = orderDetails?.items || [];

  const selectedOrderForDisplay: Order | null = selectedOrder
    ? {
      ...selectedOrder,
      status: orderDetails?.status
        ? getStatusLabel(orderDetails.status)
        : selectedOrder.status,
      date: orderDetails?.order_date
        ? formatDate(orderDetails.order_date)
        : selectedOrder.date,
      amount: Number(
        orderDetails?.total_amount ?? selectedOrder.amount,
      ),
      payment: orderDetails?.payment_status
        ? getStatusLabel(orderDetails.payment_status)
        : selectedOrder.payment,
      address: detailedAddress
        ? getAddress(detailedAddress)
        : selectedOrder.address,
      customer:
        detailedAddress?.full_name || selectedOrder.customer,
      items: detailedItems.reduce(
        (total, item) => total + Number(item.quantity || 0),
        0,
      ),
      orderItems: detailedItems,
    }
    : null;

  // =====================================
  // RENDER
  // =====================================

  return (
    <div className="min-h-screen bg-[#F4F7FA]">
      <main className="min-h-screen">
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-md sm:px-8">
          <div>
            <p className="text-xs text-slate-400">ELYORA / ADMIN</p>
            <h2 className="text-lg font-bold text-[#142435]">
              Orders Management
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => refetch()}
              disabled={refreshing}
              title="Refresh orders"
              className="rounded-xl border border-slate-200 p-2.5 text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={18}
                className={refreshing ? "animate-spin" : ""}
              />
            </button>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#142435] text-sm font-bold text-white">
              A
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-[1500px] p-4 sm:p-8">
          <section className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="mb-2 text-sm font-semibold text-[#1f5c46]">
                STORE MANAGEMENT
              </p>

              <h1 className="text-2xl font-bold tracking-tight text-[#142435] sm:text-3xl">
                Orders
              </h1>

              <p className="mt-2 text-sm text-slate-500">
                Track, review and manage customer orders.
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-[#dfe5d6] bg-[#f4efe4] px-4 py-3 text-xs font-medium text-[#1f5c46]">
              <ShoppingBag size={17} />
              Live order data
            </div>
          </section>

          {loading ? (
            <div className="flex min-h-[400px] items-center justify-center">
              <LoaderCircle
                size={38}
                className="animate-spin text-[#1f5c46]"
              />
            </div>
          ) : isError ? (
            <div className="rounded-2xl border border-red-100 bg-white p-10 text-center">
              <p className="font-semibold text-slate-700">
                Unable to load orders.
              </p>

              <button
                type="button"
                onClick={() => refetch()}
                className="mt-4 rounded-xl bg-[#142435] px-5 py-2.5 text-sm font-semibold text-white"
              >
                Try Again
              </button>
            </div>
          ) : (
            <>
              <section className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((stat) => {
                  const Icon = stat.icon;

                  return (
                    <div
                      key={stat.label}
                      className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-sm font-medium text-slate-500">
                            {stat.label}
                          </p>

                          <h3 className="mt-3 text-3xl font-bold text-[#142435]">
                            {stat.value}
                          </h3>
                        </div>

                        <div className={`rounded-xl p-3 ${stat.color}`}>
                          <Icon size={22} />
                        </div>
                      </div>

                      <div className="mt-5 border-t border-slate-100 pt-4 text-xs text-slate-400">
                        Live order statistics
                      </div>
                    </div>
                  );
                })}
              </section>

              <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-100 p-5 sm:p-6">
                  <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                    <div>
                      <h2 className="font-bold text-[#142435]">
                        All Orders
                      </h2>
                      <p className="mt-1 text-xs text-slate-500">
                        Review and search customer orders.
                      </p>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row">
                      <div className="relative">
                        <Search
                          size={17}
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                          placeholder="Search order or customer..."
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-[#1f5c46] sm:w-64"
                        />
                      </div>

                      <div className="relative">
                        <Filter
                          size={16}
                          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <select
                          value={statusFilter}
                          onChange={(e) => setStatusFilter(e.target.value)}
                          className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-9 text-sm outline-none focus:border-[#1f5c46] sm:w-44"
                        >
                          <option value="All">All Status</option>

                          {[
                            "pending",
                            "processing",
                            "shipped",
                            "delivered",
                            "cancelled",
                          ].map((status) => (
                            <option
                              key={status}
                              value={getStatusLabel(status)}
                            >
                              {getStatusLabel(status)}
                            </option>
                          ))}
                        </select>

                        <ChevronDown
                          size={15}
                          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[950px] text-left">
                    <thead className="bg-slate-50">
                      <tr className="text-[11px] uppercase tracking-wider text-slate-500">
                        <th className="px-6 py-4">Order ID</th>
                        <th className="px-6 py-4">Customer</th>
                        <th className="px-6 py-4">Date</th>
                        <th className="px-6 py-4">Amount</th>
                        <th className="px-6 py-4">Payment</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4 text-right">Action</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {filteredOrders.map((order) => (
                        <tr
                          key={order.id}
                          className="transition hover:bg-slate-50/80"
                        >
                          <td className="px-6 py-5">
                            <span className="font-semibold text-[#142435]">
                              #{order.id}
                            </span>
                          </td>

                          <td className="px-6 py-5">
                            <p className="text-sm font-semibold text-[#142435]">
                              {order.customer}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              {order.email}
                            </p>
                          </td>

                          <td className="px-6 py-5 text-sm text-slate-500">
                            {order.date}
                          </td>

                          <td className="px-6 py-5 text-sm font-semibold text-[#142435]">
                            {formatCurrency(order.amount)}
                          </td>

                          <td className="px-6 py-5">
                            <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                              {order.payment}
                            </span>
                          </td>

                          <td className="px-6 py-5">
                            <StatusDropdown order={order} />
                          </td>

                          <td className="px-6 py-5 text-right">
                            <button
                              type="button"
                              onClick={() => setSelectedOrder(order)}
                              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-[#1f5c46] transition hover:border-[#1f5c46] hover:bg-[#f4efe4]"
                            >
                              <Eye size={15} />
                              View
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {filteredOrders.length === 0 && (
                    <div className="py-16 text-center">
                      <ShoppingBag
                        size={36}
                        className="mx-auto mb-3 text-slate-300"
                      />

                      <p className="font-semibold text-[#142435]">
                        No orders found
                      </p>

                      <p className="mt-1 text-sm text-slate-400">
                        Try changing your search or status filter.
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex flex-col justify-between gap-2 border-t border-slate-100 px-5 py-4 text-xs text-slate-400 sm:flex-row sm:items-center">
                  <p>
                    Showing {filteredOrders.length} of {orders.length} orders
                  </p>
                  <p>Data retrieved from your store API.</p>
                </div>
              </section>
            </>
          )}

          <footer className="py-8 text-center text-xs text-slate-400">
            © {new Date().getFullYear()} ELYORA. Admin Dashboard.
          </footer>
        </div>
      </main>

      {/* ORDER DETAILS MODAL */}

      {selectedOrder && selectedOrderForDisplay && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#142435]/60 p-4 backdrop-blur-sm"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <p className="text-xs font-medium text-[#1f5c46]">
                  ORDER DETAILS
                </p>

                <h2 className="mt-1 text-xl font-bold text-[#142435]">
                  Order #{selectedOrder.id}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                aria-label="Close order details"
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              {detailsLoading ? (
                <div className="flex justify-center py-10">
                  <LoaderCircle
                    size={30}
                    className="animate-spin text-[#1f5c46]"
                  />
                </div>
              ) : detailsError ? (
                <p className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
                  Unable to load complete order details. Please close and try again.
                </p>
              ) : (
                <>
                  <div>
                    <p className="text-xs text-slate-400">Customer</p>
                    <p className="mt-1 font-semibold text-[#142435]">
                      {selectedOrderForDisplay.customer}
                    </p>
                    <p className="text-sm text-slate-500">
                      {selectedOrderForDisplay.email}
                    </p>

                    {detailedAddress?.phone && (
                      <p className="mt-1 text-sm text-slate-500">
                        {detailedAddress.phone}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="rounded-xl bg-slate-50 p-4">
                      <CalendarDays
                        size={18}
                        className="mb-2 text-[#1f5c46]"
                      />
                      <p className="text-xs text-slate-400">Order Date</p>
                      <p className="mt-1 text-sm font-semibold text-[#142435]">
                        {selectedOrderForDisplay.date}
                      </p>
                    </div>

                    <div className="rounded-xl bg-slate-50 p-4">
                      <ShoppingBag
                        size={18}
                        className="mb-2 text-[#1f5c46]"
                      />
                      <p className="text-xs text-slate-400">Items</p>
                      <p className="mt-1 text-sm font-semibold text-[#142435]">
                        {selectedOrderForDisplay.items} items
                      </p>
                    </div>
                  </div>

                  <div>
                    <div className="mb-2 flex items-center gap-2">
                      <MapPin size={16} className="text-[#1f5c46]" />
                      <p className="text-xs text-slate-400">
                        Delivery Address
                      </p>
                    </div>

                    <p className="text-sm font-medium leading-6 text-[#142435]">
                      {selectedOrderForDisplay.address}
                    </p>

                    {detailedAddress?.full_name && (
                      <p className="mt-1 text-xs text-slate-500">
                        Recipient: {detailedAddress.full_name}
                      </p>
                    )}
                  </div>

                  <div>
                    <h3 className="mb-3 text-sm font-bold text-[#142435]">
                      Ordered Products
                    </h3>

                    {selectedOrderForDisplay.orderItems.length === 0 ? (
                      <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
                        Product details unavailable.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {selectedOrderForDisplay.orderItems.map(
                          (item: OrderItem, index: number) => (
                            <div
                              key={item.id || `${item.product_name}-${index}`}
                              className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-3"
                            >
                              <div className="flex min-w-0 items-center gap-3">
                                {item.image && (
                                  <img
                                    src={item.image}
                                    alt={item.product_name || "Product"}
                                    className="h-14 w-14 rounded-lg object-cover"
                                  />
                                )}

                                <div className="min-w-0">
                                  <p className="text-sm font-semibold text-[#142435]">
                                    {item.product_name || "Product"}
                                  </p>

                                  {item.variant_attributes && (
                                    <p className="mt-1 text-xs text-slate-500">
                                      {item.variant_attributes}
                                    </p>
                                  )}

                                  {item.sku && (
                                    <p className="mt-1 text-xs text-slate-400">
                                      SKU: {item.sku}
                                    </p>
                                  )}

                                  <p className="mt-1 text-xs text-slate-400">
                                    Quantity: {item.quantity || 0}
                                  </p>
                                </div>
                              </div>

                              <p className="shrink-0 text-sm font-semibold text-[#142435]">
                                {formatCurrency(
                                  item.line_total ??
                                  Number(item.unit_price || 0) *
                                  Number(item.quantity || 0),
                                )}
                              </p>
                            </div>
                          ),
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-4 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="mb-2 text-xs text-slate-400">
                        Update Order Status
                      </p>
                      <StatusDropdown order={selectedOrderForDisplay} />
                    </div>

                    <div className="text-left sm:text-right">
                      <p className="text-xs text-slate-400">
                        Total Amount
                      </p>
                      <p className="mt-1 text-xl font-bold text-[#142435]">
                        {formatCurrency(selectedOrderForDisplay.amount)}
                      </p>
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="border-t border-slate-100 p-5">
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="w-full rounded-xl bg-[#142435] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1f5c46]"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Orders;
