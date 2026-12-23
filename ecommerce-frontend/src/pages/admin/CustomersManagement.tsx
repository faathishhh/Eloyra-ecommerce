
import { useEffect, useMemo, useState } from "react";
import type { ComponentType } from "react";
import { Link, NavLink } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Users,
  Truck,
  Search,
  Menu,
  X,
  Eye,
  Mail,
  ShoppingCart,
  Wallet,
  UserCheck,
  UserX,
  TrendingUp,
  Filter,
  ChevronDown,
  CalendarDays,
  CheckCircle2,
  RefreshCw,
  LoaderCircle,
  User,
} from "lucide-react";
import type { LucideProps } from "lucide-react";
import toast from "react-hot-toast";

import API from "../../api/axios";

// =====================================
// TYPES
// =====================================

type IconType = ComponentType<LucideProps>;

interface Customer {
  id: number | string;
  first_name?: string | null;
  last_name?: string | null;
  email?: string | null;
  name: string;
  is_staff?: boolean;
  is_superuser?: boolean;
  is_active: boolean;
  date_joined?: string | null;
  order_count?: number | string | null;
  total_spent?: number | string | null;
}

interface CustomerApiResponse {
  id: number | string;
  first_name?: string | null;
  last_name?: string | null;
  email?: string | null;
  is_staff?: boolean;
  is_superuser?: boolean;
  is_active?: boolean;
  date_joined?: string | null;
  order_count?: number | string | null;
  total_spent?: number | string | null;
}

interface CustomerDetails extends CustomerApiResponse {
  name?: string;
}

interface CustomerApiCollection {
  results?: CustomerApiResponse[];
}

interface NavigationItem {
  name: string;
  path: string;
  icon: IconType;
}

interface StatCardProps {
  title: string;
  value: number;
  icon: IconType;
  color: string;
  subtitle: string;
}

interface DetailRowProps {
  icon: IconType;
  label: string;
  value: string | number;
}

interface CustomerStats {
  total: number;
  active: number;
  inactive: number;
  totalOrders: number;
  totalSpent: number;
  averageSpend: number;
}

// =====================================
// NAVIGATION
// =====================================

const navigation: NavigationItem[] = [
  { name: "Dashboard", path: "/admin", icon: LayoutDashboard },
  { name: "Orders", path: "/admin/orders", icon: ShoppingBag },
  { name: "Products", path: "/admin/products", icon: Package },
  { name: "Customers", path: "/admin/customers", icon: Users },
  { name: "Shipments", path: "/admin/shipments", icon: Truck },
];

// =====================================
// HELPERS
// =====================================

const formatCurrency = (amount: number | string | null = 0): string =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

const formatDate = (date?: string | null): string => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getInitials = (
  customer: Pick<CustomerApiResponse, "first_name" | "last_name" | "email">,
): string => {
  const name =
    `${customer.first_name || ""} ${customer.last_name || ""}`.trim();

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

// =====================================
// API FUNCTIONS
// =====================================

const fetchCustomers = async (): Promise<Customer[]> => {
  const response = await API.get<
    CustomerApiResponse[] | CustomerApiCollection
  >("dashboard/users/");

  const data = Array.isArray(response.data)
    ? response.data
    : response.data?.results || [];

  // Exclude staff and superuser accounts.
  return data
    .filter((user) => !user.is_staff && !user.is_superuser)
    .map((user) => ({
      ...user,
      is_active: Boolean(user.is_active),
      name:
        `${user.first_name || ""} ${user.last_name || ""}`.trim() ||
        user.email ||
        "Unknown Customer",
    }));
};

const fetchCustomerDetails = async (
  customerId: number | string,
): Promise<CustomerDetails> => {
  const response = await API.get<CustomerDetails>(
    `dashboard/users/${customerId}/`,
  );

  return response.data;
};

// =====================================
// MAIN COMPONENT
// =====================================

export default function CustomersManagement() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [selectedCustomer, setSelectedCustomer] =
    useState<Customer | null>(null);

  // =====================================
  // CUSTOMERS QUERY
  // =====================================

  const {
    data: customers = [],
    isLoading,
    isError,
    isFetching,
    refetch: refetchCustomers,
  } = useQuery<Customer[]>({
    queryKey: ["admin-customers"],
    queryFn: fetchCustomers,
    staleTime: 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 1,
  });

  // =====================================
  // CUSTOMER DETAILS QUERY
  // =====================================

  const {
    data: customerDetails,
    isLoading: detailsLoading,
    isError: detailsError,
  } = useQuery<CustomerDetails>({
    queryKey: ["admin-customer-details", selectedCustomer?.id],
    queryFn: () => fetchCustomerDetails(selectedCustomer!.id),
    enabled: Boolean(selectedCustomer?.id),
    staleTime: 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 1,
  });

  useEffect(() => {
    if (isError) {
      toast.error("Failed to load customers.");
    }
  }, [isError]);

  useEffect(() => {
    if (detailsError) {
      toast.error("Unable to load customer details.");
    }
  }, [detailsError]);

  // =====================================
  // REFRESH
  // =====================================

  const handleRefresh = async () => {
    try {
      await refetchCustomers();
    } catch {
      toast.error("Unable to refresh customers.");
    }
  };

  // =====================================
  // FILTER CUSTOMERS
  // =====================================

  const filteredCustomers = useMemo(() => {
    return customers.filter((customer) => {
      const searchValue = search.toLowerCase().trim();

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

  // =====================================
  // CUSTOMER STATISTICS
  // =====================================

  const stats = useMemo<CustomerStats>(() => {
    const total = customers.length;

    const active = customers.filter((customer) => customer.is_active).length;

    const inactive = total - active;

    const totalOrders = customers.reduce(
      (sum, customer) => sum + Number(customer.order_count || 0),
      0,
    );

    const totalSpent = customers.reduce(
      (sum, customer) => sum + Number(customer.total_spent || 0),
      0,
    );

    const averageSpend = total > 0 ? totalSpent / total : 0;

    return {
      total,
      active,
      inactive,
      totalOrders,
      totalSpent,
      averageSpend,
    };
  }, [customers]);

  // =====================================
  // CUSTOMER MODAL
  // =====================================

  const openCustomerDetails = (customer: Customer) => {
    setSelectedCustomer(customer);
  };

  const closeCustomerDetails = () => {
    setSelectedCustomer(null);
  };

  const displayedCustomer: CustomerDetails | Customer | null =
    customerDetails || selectedCustomer;

  return (
    <div className="min-h-screen bg-[#F4F7FA] text-slate-800">
      {/* MOBILE OVERLAY */}

      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar overlay"
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR */}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col bg-[#142435] text-white transition-transform duration-300 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"
          } lg:translate-x-0`}
      >
        <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
          <Link to="/admin" className="text-2xl font-bold tracking-[0.2em]">
            ELYORA
          </Link>

          <button
            type="button"
            aria-label="Close sidebar"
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
                    `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${isActive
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

          <Link
            to="/"
            className="mt-3 flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            <ShoppingBag size={18} />
            Visit Store
          </Link>
        </div>
      </aside>

      {/* MAIN CONTENT */}

      <main className="min-h-screen lg:ml-[260px]">
        {/* HEADER */}

        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open sidebar"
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
            <span className="hidden items-center rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 sm:inline-flex">
              <span className="mr-2 mt-1 h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Live data
            </span>

            <button
              type="button"
              aria-label="Refresh customers"
              onClick={handleRefresh}
              disabled={isFetching}
              className="rounded-xl border border-slate-200 p-2.5 text-slate-600 transition hover:bg-slate-50 disabled:opacity-60"
            >
              {isFetching ? (
                <LoaderCircle size={19} className="animate-spin" />
              ) : (
                <RefreshCw size={19} />
              )}
            </button>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#142435] text-sm font-bold text-white">
              A
            </div>
          </div>
        </header>

        <div className="p-4 sm:p-8">
          {/* PAGE HEADING */}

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
              type="button"
              onClick={handleRefresh}
              disabled={isFetching}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-60"
            >
              {isFetching ? (
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                <RefreshCw size={16} />
              )}
              Refresh
            </button>
          </div>

          {/* STATISTICS */}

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

          {/* SPENDING SUMMARY */}

          <div className="mb-7 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">
                    Total Customer Spending
                  </p>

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
                  <p className="text-sm text-slate-500">
                    Average Customer Spending
                  </p>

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

          {/* CUSTOMERS TABLE */}

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 p-5">
              <div>
                <h3 className="font-bold text-slate-800">All Customers</h3>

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
                    <th className="px-6 py-4 text-right font-semibold">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {isLoading ? (
                    <tr>
                      <td colSpan={6} className="py-16 text-center">
                        <LoaderCircle
                          size={28}
                          className="mx-auto animate-spin text-[#1f5c46]"
                        />

                        <p className="mt-3 text-sm text-slate-500">
                          Loading customers...
                        </p>
                      </td>
                    </tr>
                  ) : isError ? (
                    <tr>
                      <td colSpan={6} className="py-16 text-center">
                        <Users size={32} className="mx-auto text-slate-300" />

                        <p className="mt-3 font-medium text-slate-600">
                          Unable to load customers
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          Please check your connection and try again.
                        </p>

                        <button
                          type="button"
                          onClick={() => refetchCustomers()}
                          className="mt-4 rounded-lg bg-[#1f5c46] px-4 py-2 text-xs font-semibold text-white"
                        >
                          Try Again
                        </button>
                      </td>
                    </tr>
                  ) : filteredCustomers.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-16 text-center">
                        <Users size={32} className="mx-auto text-slate-300" />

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
                            <CalendarDays
                              size={15}
                              className="text-slate-400"
                            />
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
                            type="button"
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
                Showing {filteredCustomers.length} of {customers.length}{" "}
                customers
              </p>

              <p className="text-xs text-slate-400">
                Customer data from ELYORA backend
              </p>
            </div>
          </section>
        </div>
      </main>

      {/* CUSTOMER DETAILS MODAL */}

      {selectedCustomer && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
          onClick={closeCustomerDetails}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="customer-details-title"
            className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h3
                  id="customer-details-title"
                  className="text-lg font-bold text-slate-800"
                >
                  Customer Details
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  Customer ID: #{selectedCustomer.id}
                </p>
              </div>

              <button
                type="button"
                aria-label="Close customer details"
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
                      {`${displayedCustomer.first_name || ""} ${displayedCustomer.last_name || ""
                        }`.trim() || displayedCustomer.email}
                    </h4>

                    <span
                      className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${displayedCustomer.is_active
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-red-50 text-red-700"
                        }`}
                    >
                      {displayedCustomer.is_active
                        ? "Active Account"
                        : "Inactive Account"}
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
                    value={
                      displayedCustomer.order_count ??
                      selectedCustomer.order_count ??
                      0
                    }
                  />

                  <DetailRow
                    icon={Wallet}
                    label="Total Spending"
                    value={formatCurrency(
                      displayedCustomer.total_spent ??
                      selectedCustomer.total_spent,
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
                  type="button"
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

// =====================================
// STAT CARD
// =====================================

function StatCard({
  title,
  value,
  icon: Icon,
  color,
  subtitle,
}: StatCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>

          <h3 className="mt-2 text-2xl font-bold text-slate-800">
            {Number(value || 0).toLocaleString("en-IN")}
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

// =====================================
// CUSTOMER DETAIL ROW
// =====================================

function DetailRow({ icon: Icon, label, value }: DetailRowProps) {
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
