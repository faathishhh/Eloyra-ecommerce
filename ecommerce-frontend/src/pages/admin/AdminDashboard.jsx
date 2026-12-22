import { useState } from "react";
import { NavLink, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";

import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Users,
  Truck,
  Settings,
  Menu,
  X,
  Search,
  RefreshCw,
  ArrowUpRight,
  ArrowRight,
  Clock,
  CheckCircle2,
  TrendingUp,
  CircleDollarSign,
  ChevronRight,
  LoaderCircle,
  Store,
} from "lucide-react";

import API from "../../api/axios";

// =====================================
// HELPERS
// =====================================

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));

const formatDate = (date) => {
  if (!date) return "N/A";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const statusStyles = {
  pending: "bg-amber-50 text-amber-700",
  confirmed: "bg-blue-50 text-blue-700",
  processing: "bg-violet-50 text-violet-700",
  shipped: "bg-indigo-50 text-indigo-700",
  delivered: "bg-emerald-50 text-emerald-700",
  cancelled: "bg-red-50 text-red-700",
};

// =====================================
// API
// =====================================

const fetchDashboard = async () => {
  const response = await API.get("dashboard/");
  return response.data;
};

// =====================================
// SIDEBAR NAVIGATION
// =====================================

const navigation = [
  {
    label: "Dashboard",
    path: "/admin",
    icon: LayoutDashboard,
    end: true,
  },
  {
    label: "Orders",
    path: "/admin/orders",
    icon: ShoppingBag,
  },
  {
    label: "Products",
    path: "/admin/products",
    icon: Package,
  },
  {
    label: "Customers",
    path: "/admin/customers",
    icon: Users,
  },
  {
    label: "Shipments",
    path: "/admin/shipments",
    icon: Truck,
  },
  {
    label: "Settings",
    path: "/admin/settings",
    icon: Settings,
  },
];

// =====================================
// COMPONENT
// =====================================

function AdminDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState("");

  const {
    data: dashboard,
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ["admin-dashboard"],
    queryFn: fetchDashboard,
    staleTime: 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 1,
    meta: {
      onError: () => toast.error("Unable to load dashboard data."),
    },
  });

  const handleRefresh = async () => {
    try {
      await refetch();
    } catch {
      toast.error("Unable to refresh dashboard.");
    }
  };

  // =====================================
  // DASHBOARD DATA
  // =====================================

  const pendingOrders = dashboard?.orders?.pending || 0;
  const confirmedOrders = dashboard?.orders?.confirmed || 0;
  const deliveredOrders = dashboard?.orders?.delivered || 0;

  const recentOrders = (dashboard?.recent_orders || [])
    .filter((order) => {
      const value = search.toLowerCase();

      return (
        String(order.id).includes(value) ||
        String(order.status || "")
          .toLowerCase()
          .includes(value) ||
        String(order.user || "")
          .toLowerCase()
          .includes(value)
      );
    })
    .slice(0, 6);

  // =====================================
  // STAT CARDS
  // =====================================

  const stats = [
    {
      label: "Total Orders",
      value: dashboard?.total_orders || 0,
      icon: ShoppingBag,
      color: "bg-violet-50 text-violet-600",
      note: `${pendingOrders} pending orders`,
    },
    {
      label: "Total Products",
      value: dashboard?.total_products || 0,
      icon: Package,
      color: "bg-blue-50 text-blue-600",
      note: "Products in store",
    },
    {
      label: "Total Customers",
      value: dashboard?.total_users || 0,
      icon: Users,
      color: "bg-orange-50 text-orange-600",
      note: "Registered accounts",
    },
    {
      label: "Total Categories",
      value: dashboard?.total_categories || 0,
      icon: Store,
      color: "bg-emerald-50 text-emerald-600",
      note: "Product categories",
    },
  ];

  // =====================================
  // SIDEBAR
  // =====================================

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
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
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
                      ? "bg-[#1f5c46] text-white shadow-lg shadow-[#1f5c46]/10"
                      : "text-slate-400 hover:bg-white/5 hover:text-white"
                  }`
                }
              >
                <Icon size={19} />
                {item.label}

                {item.end && <ChevronRight size={16} className="ml-auto" />}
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
          <Store size={18} />
          Visit Store
        </Link>
      </div>
    </div>
  );

  // =====================================
  // MAIN UI
  // =====================================

  return (
    <div className="min-h-screen bg-[#F4F7FA]">
      {/* DESKTOP SIDEBAR */}

      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[260px] lg:block">
        <SidebarContent />
      </aside>

      {/* MOBILE SIDEBAR */}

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

      {/* MAIN CONTENT */}

      <main className="min-h-screen lg:ml-[260px]">
        {/* TOP BAR */}

        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-4">
            <button
              type="button"
              aria-label="Open sidebar"
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-slate-200 p-2 text-slate-700 lg:hidden"
            >
              <Menu size={21} />
            </button>

            <div>
              <p className="text-xs text-slate-400">ELYORA / ADMIN</p>
              <h2 className="text-lg font-bold text-[#142435]">Dashboard</h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative hidden md:block">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                placeholder="Search orders..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-56 rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-[#1f5c46]"
              />
            </div>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={isFetching}
              title="Refresh dashboard"
              aria-label="Refresh dashboard"
              className="rounded-xl border border-slate-200 p-2.5 text-slate-600 transition hover:bg-slate-50 disabled:opacity-60"
            >
              <RefreshCw
                size={18}
                className={isFetching ? "animate-spin" : ""}
              />
            </button>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#142435] text-sm font-bold text-white">
              A
            </div>
          </div>
        </header>

        {/* DASHBOARD BODY */}

        <div className="mx-auto max-w-[1500px] p-4 sm:p-8">
          {/* WELCOME */}

          <section className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="mb-2 text-sm font-semibold text-[#1f5c46]">
                STORE OVERVIEW
              </p>

              <h1 className="text-2xl font-bold tracking-tight text-[#142435] sm:text-3xl">
                Welcome to ELYORA
              </h1>

              <p className="mt-2 text-sm text-slate-500">
                Here's what's happening with your store today.
              </p>
            </div>

            <Link
              to="/admin/shipments"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#142435] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#203B50]"
            >
              <Truck size={18} />
              Manage Shipments
              <ArrowUpRight size={16} />
            </Link>
          </section>

          {isLoading ? (
            <div className="flex min-h-[400px] items-center justify-center">
              <LoaderCircle size={38} className="animate-spin text-[#1f5c46]" />
            </div>
          ) : isError || !dashboard ? (
            <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-8 text-center">
              <ShoppingBag size={38} className="mb-3 text-slate-300" />

              <h3 className="font-bold text-[#142435]">
                Dashboard data unavailable
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Please check your connection and try again.
              </p>

              <button
                type="button"
                onClick={() => refetch()}
                disabled={isFetching}
                className="mt-5 rounded-xl bg-[#1f5c46] px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
              >
                {isFetching ? "Loading..." : "Try Again"}
              </button>
            </div>
          ) : (
            <>
              {/* STATISTICS */}

              <section className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((stat) => {
                  const Icon = stat.icon;

                  return (
                    <div
                      key={stat.label}
                      className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-sm font-medium text-slate-500">
                            {stat.label}
                          </p>

                          <h3 className="mt-3 text-3xl font-bold tracking-tight text-[#142435]">
                            {Number(stat.value).toLocaleString("en-IN")}
                          </h3>
                        </div>

                        <div className={`rounded-xl p-3 ${stat.color}`}>
                          <Icon size={22} />
                        </div>
                      </div>

                      <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4">
                        <span className="h-2 w-2 rounded-full bg-[#1f5c46]" />
                        <p className="text-xs text-slate-500">{stat.note}</p>
                      </div>
                    </div>
                  );
                })}
              </section>

              {/* SUMMARY PANELS */}

              <section className="mb-8 grid grid-cols-1 gap-5 xl:grid-cols-3">
                {/* ORDER SUMMARY */}

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-2">
                  <div className="mb-6 flex items-center justify-between">
                    <div>
                      <h2 className="font-bold text-[#142435]">
                        Order Overview
                      </h2>

                      <p className="mt-1 text-xs text-slate-500">
                        Current order status summary
                      </p>
                    </div>

                    <ShoppingBag className="text-[#1f5c46]" size={22} />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="rounded-xl bg-amber-50 p-5">
                      <Clock className="mb-3 text-amber-600" size={22} />
                      <p className="text-sm text-amber-700">Pending</p>
                      <h3 className="mt-1 text-2xl font-bold text-amber-800">
                        {pendingOrders}
                      </h3>
                    </div>

                    <div className="rounded-xl bg-blue-50 p-5">
                      <ShoppingBag className="mb-3 text-blue-600" size={22} />
                      <p className="text-sm text-blue-700">Confirmed</p>
                      <h3 className="mt-1 text-2xl font-bold text-blue-800">
                        {confirmedOrders}
                      </h3>
                    </div>

                    <div className="rounded-xl bg-emerald-50 p-5">
                      <CheckCircle2
                        className="mb-3 text-emerald-600"
                        size={22}
                      />
                      <p className="text-sm text-emerald-700">Delivered</p>
                      <h3 className="mt-1 text-2xl font-bold text-emerald-800">
                        {deliveredOrders}
                      </h3>
                    </div>
                  </div>
                </div>

                {/* TOTAL REVENUE */}

                <div className="relative overflow-hidden rounded-2xl bg-[#142435] p-6 text-white shadow-sm">
                  <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full border-[25px] border-white/5" />

                  <div className="relative">
                    <div className="mb-6 flex items-center justify-between">
                      <p className="text-sm text-slate-300">Total Revenue</p>
                      <CircleDollarSign size={24} className="text-[#35D1BB]" />
                    </div>

                    <h2 className="text-3xl font-bold tracking-tight">
                      {formatCurrency(dashboard.total_revenue)}
                    </h2>

                    <p className="mt-3 text-xs leading-5 text-slate-400">
                      Revenue reported by your store dashboard.
                    </p>

                    <div className="mt-8 flex items-center gap-2 text-sm font-medium text-[#35D1BB]">
                      <TrendingUp size={17} />
                      {dashboard.total_orders || 0} total orders
                    </div>
                  </div>
                </div>
              </section>

              {/* RECENT ORDERS */}

              <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="font-bold text-[#142435]">Recent Orders</h2>
                    <p className="mt-1 text-xs text-slate-500">
                      Latest orders placed by customers
                    </p>
                  </div>

                  <span className="rounded-lg bg-[#f4efe4] px-3 py-2 text-xs font-semibold text-[#1f5c46]">
                    {dashboard.total_orders || 0} Total Orders
                  </span>
                </div>

                {recentOrders.length === 0 ? (
                  <div className="py-16 text-center">
                    <ShoppingBag
                      size={38}
                      className="mx-auto mb-3 text-slate-300"
                    />
                    <p className="text-sm text-slate-500">
                      No orders available.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[650px] text-left">
                      <thead className="bg-slate-50">
                        <tr className="text-[11px] uppercase tracking-wider text-slate-500">
                          <th className="px-6 py-4">Order ID</th>
                          <th className="px-6 py-4">Customer</th>
                          <th className="px-6 py-4">Date</th>
                          <th className="px-6 py-4">Amount</th>
                          <th className="px-6 py-4">Status</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-100">
                        {recentOrders.map((order) => (
                          <tr
                            key={order.id}
                            className="transition hover:bg-slate-50"
                          >
                            <td className="px-6 py-4">
                              <span className="font-semibold text-[#142435]">
                                #{order.id}
                              </span>
                            </td>

                            <td className="px-6 py-4 text-sm text-slate-500">
                              {order.user || "N/A"}
                            </td>

                            <td className="px-6 py-4 text-sm text-slate-500">
                              {formatDate(order.order_date)}
                            </td>

                            <td className="px-6 py-4 text-sm font-semibold text-[#142435]">
                              {formatCurrency(order.total_amount)}
                            </td>

                            <td className="px-6 py-4">
                              <span
                                className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
                                  statusStyles[
                                    String(order.status || "").toLowerCase()
                                  ] || "bg-slate-100 text-slate-600"
                                }`}
                              >
                                {order.status || "Unknown"}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                <div className="flex justify-end border-t border-slate-100 p-4">
                  <Link
                    to="/admin/orders"
                    className="flex items-center gap-2 text-sm font-semibold text-[#1f5c46] hover:text-[#174b39]"
                  >
                    View All Orders
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </section>

              {/* SHIPMENT QUICK LINK */}

              <section className="mt-6 flex flex-col justify-between gap-4 rounded-2xl border border-[#dfe5d6] bg-[#f4efe4] p-6 sm:flex-row sm:items-center">
                <div className="flex items-center gap-4">
                  <div className="rounded-xl bg-white p-3 text-[#1f5c46] shadow-sm">
                    <Truck size={25} />
                  </div>

                  <div>
                    <h3 className="font-bold text-[#142435]">
                      Shipment Management
                    </h3>

                    <p className="mt-1 text-sm text-slate-600">
                      Manage courier details and delivery tracking.
                    </p>
                  </div>
                </div>

                <Link
                  to="/admin/shipments"
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#1f5c46] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#174b39]"
                >
                  Open Shipments
                  <ArrowRight size={17} />
                </Link>
              </section>
            </>
          )}

          <footer className="py-8 text-center text-xs text-slate-400">
            © {new Date().getFullYear()} ELYORA. Admin Dashboard.
          </footer>
        </div>
      </main>
    </div>
  );
}

export default AdminDashboard;
