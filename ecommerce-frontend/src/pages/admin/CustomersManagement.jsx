
import { useEffect, useMemo, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Users,
  Truck,
  Search,
  Bell,
  Menu,
  X,
  Eye,
  Mail,
  ShoppingCart,
  Wallet,
  UserCheck,
  UserX,
  TrendingUp,
  ArrowUpRight,
  Filter,
  ChevronDown,
  CalendarDays,
  Clock,
  CheckCircle2,
  RefreshCw,
  LoaderCircle,
  User,
} from "lucide-react";
import toast from "react-hot-toast";
import API from "../../api/axios";

const navigation = [
  { name: "Dashboard", path: "/admin", icon: LayoutDashboard },
  { name: "Orders", path: "/admin/orders", icon: ShoppingBag },
  { name: "Products", path: "/admin/products", icon: Package },
  { name: "Customers", path: "/admin/customers", icon: Users },
  { name: "Shipments", path: "/admin/shipments", icon: Truck },
];

const formatCurrency = (amount = 0) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

const formatDate = (date) => {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getInitials = (customer) => {
  const name = `${customer.first_name || ""} ${customer.last_name || ""}`.trim();

  if (name) {
    return name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  }

  return (customer.email || "U").slice(0, 1).toUpperCase();
};

export default function CustomersManagement() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerDetails, setCustomerDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const loadCustomers = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const response = await API.get("dashboard/users/");

      const data = Array.isArray(response.data)
        ? response.data
        : response.data?.results || [];

      // Exclude staff and superuser accounts from customer management.
      const customerList = data
        .filter((user) => !user.is_staff && !user.is_superuser)
        .map((user) => ({
          ...user,
          name:
            `${user.first_name || ""} ${user.last_name || ""}`.trim() ||
            user.email,
        }));

      setCustomers(customerList);
    } catch (error) {
      console.error("Customer loading error:", error);
      toast.error(
        error.response?.data?.detail || "Failed to load customers."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  const filteredCustomers = useMemo(() => {
    return customers.filter((customer) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        customer.name?.toLowerCase().includes(searchValue) ||
        customer.email?.toLowerCase().includes(searchValue) ||
        String(customer.id).includes(searchValue);

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && customer.is_active) ||
        (statusFilter === "inactive" && !customer.is_active);

      return matchesSearch && matchesStatus;
    });
  }, [customers, search, statusFilter]);

  const stats = useMemo(() => {
    const total = customers.length;
    const active = customers.filter((customer) => customer.is_active).length;
    const inactive = total - active;

    const totalOrders = customers.reduce(
      (sum, customer) => sum + Number(customer.order_count || 0),
      0
    );

    const totalSpent = customers.reduce(
      (sum, customer) => sum + Number(customer.total_spent || 0),
      0
    );

    const averageSpend = total
      ? totalSpent / total
      : 0;

    return {
      total,
      active,
      inactive,
      totalOrders,
      totalSpent,
      averageSpend,
    };
  }, [customers]);

  const openCustomerDetails = async (customer) => {
    setSelectedCustomer(customer);
    setCustomerDetails(null);
    setDetailsLoading(true);

    try {
      const response = await API.get(
        `dashboard/users/${customer.id}/`
      );

      setCustomerDetails(response.data);
    } catch (error) {
      console.error("Customer details error:", error);
      toast.error("Unable to load customer details.");
      setCustomerDetails(customer);
    } finally {
      setDetailsLoading(false);
    }
  };

  const closeCustomerDetails = () => {
    setSelectedCustomer(null);
    setCustomerDetails(null);
  };

  const displayedCustomer = customerDetails || selectedCustomer;

  return (
    <div className="min-h-screen bg-[#F4F7FA] text-slate-800">

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col bg-[#142435] text-white transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
          <Link to="/admin" className="text-2xl font-bold tracking-[0.2em]">
            ELYORA
          </Link>

          <button
            onClick={() => setSidebarOpen(false)}
            className="text-white lg:hidden"
          >
            <X size={22} />
          </button>
        </div>

        <div className="px-5 py-6">
          <p className="mb-4 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">
            Main Menu
          </p>

          <nav className="space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.name}
                  to={item.path}
                  end={item.path === "/admin"}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                      isActive
                        ? "bg-[#1f5c46] text-white shadow-lg"
                        : "text-slate-300 hover:bg-white/10 hover:text-white"
                    }`
                  }
                >
                  <Icon size={19} />
                  {item.name}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto border-t border-white/10 p-5">
          <div className="flex items-center gap-3 rounded-xl bg-white/5 p-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1f5c46]">
              <User size={19} />
            </div>

            <div>
              <p className="text-sm font-semibold">Administrator</p>
              <p className="text-xs text-slate-400">ELYORA Admin</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="min-h-screen lg:ml-[260px]">

        {/* Header */}
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 hover:bg-slate-100 lg:hidden"
            >
              <Menu size={22} />
            </button>

            <div>
              <h1 className="text-lg font-bold text-slate-800 sm:text-xl">
                Customer Management
              </h1>
              <p className="hidden text-xs text-slate-500 sm:block">
                Manage and view your registered customers
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 sm:inline-flex">
              <span className="mr-2 mt-1 h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Live data
            </span>

            <button className="relative rounded-xl border border-slate-200 p-2.5 text-slate-600 hover:bg-slate-50">
              <Bell size={19} />
            </button>
          </div>
        </header>

        <div className="p-4 sm:p-8">

          {/* Page heading */}
          <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-800">
                Customers Overview
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Monitor customer registrations, orders and spending.
              </p>
            </div>

            <button
              onClick={() => loadCustomers(true)}
              disabled={refreshing}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-60"
            >
              {refreshing ? (
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                <RefreshCw size={16} />
              )}
              Refresh
            </button>
          </div>

          {/* Statistics */}
          <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <StatCard
              title="Total Customers"
              value={stats.total}
              icon={Users}
              color="bg-emerald-50 text-emerald-700"
              subtitle="Registered customers"
            />

            <StatCard
              title="Active Customers"
              value={stats.active}
              icon={UserCheck}
              color="bg-blue-50 text-blue-700"
              subtitle="Currently active"
            />

            <StatCard
              title="Inactive Customers"
              value={stats.inactive}
              icon={UserX}
              color="bg-amber-50 text-amber-700"
              subtitle="Inactive accounts"
            />

            <StatCard
              title="Total Orders"
              value={stats.totalOrders}
              icon={ShoppingCart}
              color="bg-violet-50 text-violet-700"
              subtitle="Orders from customers"
            />
          </div>

          {/* Spending summary */}
          <div className="mb-7 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">Total Customer Spending</p>
                  <h3 className="mt-2 text-2xl font-bold text-slate-800">
                    {formatCurrency(stats.totalSpent)}
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    Combined spending from customer accounts
                  </p>
                </div>

                <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
                  <Wallet size={23} />
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">Average Customer Spending</p>
                  <h3 className="mt-2 text-2xl font-bold text-slate-800">
                    {formatCurrency(stats.averageSpend)}
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    Average across all customers
                  </p>
                </div>

                <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                  <TrendingUp size={23} />
                </div>
              </div>
            </div>
          </div>

          {/* Customers table */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 p-5">
              <div>
                <h3 className="font-bold text-slate-800">
                  All Customers
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  {filteredCustomers.length} customers found
                </p>
              </div>

              <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">

                <div className="relative flex-1 sm:w-64">
                  <Search
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search customers..."
                    className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-[#1f5c46]"
                  />
                </div>

                <div className="relative">
                  <Filter
                    size={15}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-9 text-sm outline-none focus:border-[#1f5c46] sm:w-40"
                  >
                    <option value="all">All Status</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>

                  <ChevronDown
                    size={15}
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">

              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-slate-50">
                  <tr className="text-xs uppercase tracking-wider text-slate-500">
                    <th className="px-6 py-4 font-semibold">Customer</th>
                    <th className="px-6 py-4 font-semibold">Joined Date</th>
                    <th className="px-6 py-4 font-semibold">Orders</th>
                    <th className="px-6 py-4 font-semibold">Total Spent</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                    <th className="px-6 py-4 text-right font-semibold">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">

                  {loading ? (
                    <tr>
                      <td colSpan="6" className="py-16 text-center">
                        <LoaderCircle
                          size={28}
                          className="mx-auto animate-spin text-[#1f5c46]"
                        />
                        <p className="mt-3 text-sm text-slate-500">
                          Loading customers...
                        </p>
                      </td>
                    </tr>
                  ) : filteredCustomers.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="py-16 text-center">
                        <Users
                          size={32}
                          className="mx-auto text-slate-300"
                        />
                        <p className="mt-3 font-medium text-slate-600">
                          No customers found
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          Try changing your search or filter.
                        </p>
                      </td>
                    </tr>
                  ) : (
                    filteredCustomers.map((customer) => (
                      <tr
                        key={customer.id}
                        className="transition hover:bg-slate-50/70"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#e8f2ed] text-sm font-bold text-[#1f5c46]">
                              {getInitials(customer)}
                            </div>

                            <div>
                              <p className="text-sm font-semibold text-slate-800">
                                {customer.name}
                              </p>
                              <p className="mt-0.5 text-xs text-slate-500">
                                {customer.email}
                              </p>
                              <p className="text-[10px] text-slate-400">
                                ID: #{customer.id}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <CalendarDays size={15} className="text-slate-400" />
                            {formatDate(customer.date_joined)}
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <span className="text-sm font-semibold text-slate-700">
                            {customer.order_count || 0}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          <span className="text-sm font-semibold text-slate-700">
                            {formatCurrency(customer.total_spent)}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          {customer.is_active ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                              <CheckCircle2 size={13} />
                              Active
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700">
                              <X size={13} />
                              Inactive
                            </span>
                          )}
                        </td>

                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => openCustomerDetails(customer)}
                            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-[#1f5c46] hover:bg-[#1f5c46] hover:text-white"
                          >
                            <Eye size={15} />
                            View
                          </button>
                        </td>
                      </tr>
                    ))
                  )}

                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-6 py-4">
              <p className="text-xs text-slate-500">
                Showing {filteredCustomers.length} of {customers.length} customers
              </p>
              <p className="text-xs text-slate-400">
                Customer data from ELYORA backend
              </p>
            </div>
          </section>

        </div>
      </main>

      {/* Customer details modal */}
      {selectedCustomer && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
          onClick={closeCustomerDetails}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h3 className="text-lg font-bold text-slate-800">
                  Customer Details
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Customer ID: #{selectedCustomer.id}
                </p>
              </div>

              <button
                onClick={closeCustomerDetails}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            {detailsLoading ? (
              <div className="py-16 text-center">
                <LoaderCircle
                  size={28}
                  className="mx-auto animate-spin text-[#1f5c46]"
                />
                <p className="mt-3 text-sm text-slate-500">
                  Loading customer details...
                </p>
              </div>
            ) : displayedCustomer ? (
              <div className="p-6">

                <div className="mb-6 flex items-center gap-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#e8f2ed] text-xl font-bold text-[#1f5c46]">
                    {getInitials(displayedCustomer)}
                  </div>

                  <div className="min-w-0">
                    <h4 className="break-words text-lg font-bold text-slate-800">
                      {`${displayedCustomer.first_name || ""} ${displayedCustomer.last_name || ""}`.trim() ||
                        displayedCustomer.email}
                    </h4>

                    <span
                      className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                        displayedCustomer.is_active
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-red-50 text-red-700"
                      }`}
                    >
                      {displayedCustomer.is_active ? "Active Account" : "Inactive Account"}
                    </span>
                  </div>
                </div>

                <div className="space-y-4">

                  <DetailRow
                    icon={Mail}
                    label="Email Address"
                    value={displayedCustomer.email || "Not provided"}
                  />

                  <DetailRow
                    icon={CalendarDays}
                    label="Registration Date"
                    value={formatDate(displayedCustomer.date_joined)}
                  />

                  <DetailRow
                    icon={ShoppingCart}
                    label="Total Orders"
                    value={displayedCustomer.order_count ?? selectedCustomer.order_count ?? 0}
                  />

                  <DetailRow
                    icon={Wallet}
                    label="Total Spending"
                    value={formatCurrency(
                      displayedCustomer.total_spent ??
                      selectedCustomer.total_spent
                    )}
                  />

                  <DetailRow
                    icon={User}
                    label="Account ID"
                    value={`#${displayedCustomer.id}`}
                  />

                </div>

                <div className="mt-6 rounded-xl bg-slate-50 p-4">
                  <p className="text-xs leading-5 text-slate-500">
                    Phone number and location are not currently available from
                    the customer API.
                  </p>
                </div>

                <button
                  onClick={closeCustomerDetails}
                  className="mt-6 w-full rounded-xl bg-[#1f5c46] py-3 text-sm font-semibold text-white transition hover:bg-[#174936]"
                >
                  Close Details
                </button>

              </div>
            ) : null}
          </div>
        </div>
      )}

    </div>
  );
}

function StatCard({ title, value, icon: Icon, color, subtitle }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h3 className="mt-2 text-2xl font-bold text-slate-800">
            {value}
          </h3>
          <p className="mt-1 text-xs text-slate-400">{subtitle}</p>
        </div>

        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={22} />
        </div>
      </div>
    </div>
  );
}

function DetailRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <div className="rounded-lg bg-slate-100 p-2 text-slate-500">
        <Icon size={17} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-xs text-slate-400">{label}</p>
        <p className="mt-1 break-words text-sm font-medium text-slate-700">
          {value}
        </p>
      </div>
    </div>
  );
}