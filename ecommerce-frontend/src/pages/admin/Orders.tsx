
import { useMemo, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import type { AxiosError } from "axios";
import toast from "react-hot-toast";
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Users,
  Truck,
  Menu,
  X,
  Search,
  Eye,
  ChevronDown,
  Clock,
  CheckCircle2,
  CircleDollarSign,
  Filter,
  ArrowUpRight,
  RefreshCw,
  LoaderCircle,
  MapPin,
  CalendarDays,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import API from "../../api/axios";

// =====================================
// TYPES
// =====================================

interface NavigationItem {
  label: string;
  path: string;
  icon: LucideIcon;
  end?: boolean;
}

interface OrderAddress {
  full_name?: string | null;
  address_line?: string | null;
  city?: string | null;
  state?: string | null;
  pincode?: string | number | null;
  country?: string | null;
}

interface OrderItem {
  id?: number | string;
  product_name?: string | null;
  size?: string | null;
  colour?: string | null;
  quantity?: number | string | null;
  price?: number | string | null;
}

interface ApiOrder {
  id: number | string;
  user?: number | string | null;
  user_email?: string | null;
  order_date?: string | null;
  total_amount?: number | string | null;
  status?: string | null;
  payment_status?: string | null;
  address_details?: OrderAddress | null;
  order_items?: OrderItem[] | null;
}

interface Order extends ApiOrder {
  customer: string;
  email: string;
  date: string;
  amount: number;
  status: string;
  items: number;
  address: string;
  payment: string;
  orderItems: OrderItem[];
}

interface ApiOrderList {
  results?: ApiOrder[];
}

interface StatusVariables {
  orderId: number | string;
  status: string;
}

interface StatusMutationResult {
  orderId: number | string;
  status: string;
}

interface MutationContext {
  previousOrders?: Order[];
}

interface ApiErrorData {
  detail?: string;
  message?: string;
}

// =====================================
// NAVIGATION
// =====================================

const navigation: NavigationItem[] = [
  { label: "Dashboard", path: "/admin", icon: LayoutDashboard, end: true },
  { label: "Orders", path: "/admin/orders", icon: ShoppingBag },
  { label: "Products", path: "/admin/products", icon: Package },
  { label: "Customers", path: "/admin/customers", icon: Users },
  { label: "Shipments", path: "/admin/shipments", icon: Truck },
];

const ORDER_STATUSES = [
  "pending",
  "confirmed",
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

const getStatusLabel = (status: string | null | undefined): string =>
  status
    ? status.charAt(0).toUpperCase() + status.slice(1).toLowerCase()
    : "Unknown";

const statusStyle: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700",
  confirmed: "bg-blue-50 text-blue-700",
  processing: "bg-violet-50 text-violet-700",
  shipped: "bg-indigo-50 text-indigo-700",
  delivered: "bg-emerald-50 text-emerald-700",
  cancelled: "bg-red-50 text-red-700",
};

const normalizeOrder = (order: ApiOrder): Order => {
  const items = Array.isArray(order.order_items) ? order.order_items : [];
  const address = order.address_details || {};

  const itemCount = items.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0,
  );

  const addressParts = [
    address.address_line,
    address.city,
    address.state,
    address.pincode,
    address.country,
  ].filter(Boolean);

  return {
    ...order,
    customer:
      address.full_name ||
      order.user_email ||
      `Customer #${order.user || "N/A"}`,
    email: order.user_email || "N/A",
    date: formatDate(order.order_date),
    amount: Number(order.total_amount || 0),
    status: getStatusLabel(order.status),
    items: itemCount,
    address: addressParts.length
      ? addressParts.join(", ")
      : "Address details unavailable",
    payment: order.payment_status
      ? getStatusLabel(order.payment_status)
      : "Not available",
    orderItems: items,
  };
};

// =====================================
// MAIN COMPONENT
// =====================================

function Orders() {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const {
    data: orders = [],
    isPending: loading,
    isFetching: refreshing,
    isError,
    refetch,
  } = useQuery<Order[]>({
    queryKey: ["admin-orders"],
    queryFn: async () => {
      const response = await API.get<ApiOrder[] | ApiOrderList>(
        "dashboard/orders/",
      );

      const data = response.data;

      const list = Array.isArray(data)
        ? data
        : Array.isArray(data?.results)
          ? data.results
          : [];

      return list.map(normalizeOrder);
    },
  });

  const statusMutation = useMutation<
    StatusMutationResult,
    AxiosError<ApiErrorData>,
    StatusVariables,
    MutationContext
  >({
    mutationFn: async ({ orderId, status }) => {
      const response = await API.patch<{ status?: string }>(
        `dashboard/orders/${orderId}/`,
        { status },
      );

      return {
        orderId,
        status: getStatusLabel(response.data?.status || status),
      };
    },

    onMutate: async ({ orderId, status }) => {
      await queryClient.cancelQueries({ queryKey: ["admin-orders"] });

      const previousOrders =
        queryClient.getQueryData<Order[]>(["admin-orders"]);

      queryClient.setQueryData<Order[]>(["admin-orders"], (current = []) =>
        current.map((order) =>
          Number(order.id) === Number(orderId)
            ? { ...order, status: getStatusLabel(status) }
            : order,
        ),
      );

      setSelectedOrder((current) =>
        current && Number(current.id) === Number(orderId)
          ? { ...current, status: getStatusLabel(status) }
          : current,
      );

      return { previousOrders };
    },

    onError: (error, _variables, context) => {
      if (context?.previousOrders) {
        queryClient.setQueryData(
          ["admin-orders"],
          context.previousOrders,
        );
      }

      toast.error(
        error.response?.data?.detail ||
          "Unable to update order status.",
      );
    },

    onSuccess: ({ orderId, status }) => {
      setSelectedOrder((current) =>
        current && Number(current.id) === Number(orderId)
          ? { ...current, status }
          : current,
      );

      toast.success(`Order #${orderId} status updated to ${status}.`);
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-orders"] });
    },
  });

  const handleStatusChange = (
    orderId: number | string,
    newStatus: string,
  ) => {
    const order = orders.find(
      (item) => Number(item.id) === Number(orderId),
    );

    if (!order || order.status.toLowerCase() === newStatus.toLowerCase()) {
      return;
    }

    statusMutation.mutate({ orderId, status: newStatus });
  };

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

  const StatusDropdown = ({ order }: { order: Order }) => (
    <div className="relative inline-block">
      <select
        value={order.status.toLowerCase()}
        disabled={statusMutation.isPending}
        onChange={(e) => handleStatusChange(order.id, e.target.value)}
        className={`appearance-none rounded-lg border border-slate-200 py-2 pl-3 pr-8 text-xs font-semibold outline-none transition focus:border-[#1f5c46] disabled:cursor-not-allowed disabled:opacity-50 ${
          statusStyle[order.status.toLowerCase()] ||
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

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-[#142435] text-white">
      <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
        <Link to="/admin" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1f5c46]">
            <ShoppingBag size={22} />
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-[0.15em]">ELYORA</h1>
            <p className="text-[10px] tracking-[0.22em] text-slate-400">
              ADMINISTRATION
            </p>
          </div>
        </Link>

        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
          className="rounded-lg p-2 text-slate-400 hover:bg-white/10 lg:hidden"
        >
          <X size={20} />
        </button>
      </div>

      <div className="px-5 pt-8">
        <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
          Main Menu
        </p>

        <nav className="space-y-2">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                    isActive
                      ? "bg-[#1f5c46] text-white shadow-lg"
                      : "text-slate-400 hover:bg-white/5 hover:text-white"
                  }`
                }
              >
                <Icon size={19} />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto border-t border-white/10 p-5">
        <div className="mb-4 rounded-xl bg-white/5 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1f5c46] font-bold">
              A
            </div>

            <div>
              <p className="text-sm font-semibold">Administrator</p>
              <p className="text-xs text-slate-400">Store Management</p>
            </div>
          </div>
        </div>

        <Link
          to="/"
          className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-400 transition hover:bg-white/5 hover:text-white"
        >
          <ArrowUpRight size={18} />
          Visit Store
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F4F7FA]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[260px] lg:block">
        <SidebarContent />
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close sidebar"
            onClick={() => setSidebarOpen(false)}
            className="absolute inset-0 bg-black/50"
          />

          <aside className="absolute inset-y-0 left-0 w-[280px] shadow-2xl">
            <SidebarContent />
          </aside>
        </div>
      )}

      <main className="min-h-screen lg:ml-[260px]">
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="rounded-xl border border-slate-200 p-2 text-slate-700 lg:hidden"
            >
              <Menu size={21} />
            </button>

            <div>
              <p className="text-xs text-slate-400">ELYORA / ADMIN</p>
              <h2 className="text-lg font-bold text-[#142435]">
                Orders Management
              </h2>
            </div>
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
                      <h2 className="font-bold text-[#142435]">All Orders</h2>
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
                          {ORDER_STATUSES.map((status) => (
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

      {selectedOrder && (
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
              <div>
                <p className="text-xs text-slate-400">Customer</p>
                <p className="mt-1 font-semibold text-[#142435]">
                  {selectedOrder.customer}
                </p>
                <p className="text-sm text-slate-500">
                  {selectedOrder.email}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-xl bg-slate-50 p-4">
                  <CalendarDays size={18} className="mb-2 text-[#1f5c46]" />
                  <p className="text-xs text-slate-400">Order Date</p>
                  <p className="mt-1 text-sm font-semibold text-[#142435]">
                    {selectedOrder.date}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <ShoppingBag size={18} className="mb-2 text-[#1f5c46]" />
                  <p className="text-xs text-slate-400">Items</p>
                  <p className="mt-1 text-sm font-semibold text-[#142435]">
                    {selectedOrder.items} items
                  </p>
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center gap-2">
                  <MapPin size={16} className="text-[#1f5c46]" />
                  <p className="text-xs text-slate-400">Delivery Address</p>
                </div>

                <p className="text-sm font-medium leading-6 text-[#142435]">
                  {selectedOrder.address}
                </p>
              </div>

              <div>
                <h3 className="mb-3 text-sm font-bold text-[#142435]">
                  Ordered Products
                </h3>

                {selectedOrder.orderItems.length === 0 ? (
                  <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
                    Product details unavailable.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {selectedOrder.orderItems.map((item, index) => (
                      <div
                        key={item.id || `${item.product_name}-${index}`}
                        className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-3"
                      >
                        <div>
                          <p className="text-sm font-semibold text-[#142435]">
                            {item.product_name || "Product"}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            {item.size || ""}
                            {item.colour ? ` · ${item.colour}` : ""}
                          </p>

                          <p className="mt-1 text-xs text-slate-400">
                            Quantity: {item.quantity || 0}
                          </p>
                        </div>

                        <p className="text-sm font-semibold text-[#142435]">
                          {formatCurrency(
                            Number(item.price || 0) *
                              Number(item.quantity || 0),
                          )}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-4 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="mb-2 text-xs text-slate-400">
                    Update Order Status
                  </p>
                  <StatusDropdown order={selectedOrder} />
                </div>

                <div className="text-left sm:text-right">
                  <p className="text-xs text-slate-400">Total Amount</p>
                  <p className="mt-1 text-xl font-bold text-[#142435]">
                    {formatCurrency(selectedOrder.amount)}
                  </p>
                </div>
              </div>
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
