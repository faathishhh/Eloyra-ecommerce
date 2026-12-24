
import { useState } from "react";
import type { LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Boxes,
  CalendarDays,
  CheckCircle2,
  Clock,
  DollarSign,
  LayoutDashboard,
  Package,
  RefreshCw,
  ShoppingBag,
  ShoppingCart,
  Tags,
  TrendingUp,
  Users,
} from "lucide-react";

import { useAdminDashboard } from "../../service/admin/dashboard/useDashboard";

interface StatItem {
  label: string;
  value: string | number;
  icon: LucideIcon;
  color: string;
  note: string;
}

const AdminDashboard = () => {
  const [refreshing, setRefreshing] = useState(false);

  const {
    data: dashboard,
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useAdminDashboard();

  const handleRefresh = async () => {
    setRefreshing(true);

    try {
      await refetch();
    } finally {
      setRefreshing(false);
    }
  };

  const stats: StatItem[] = [
    {
      label: "Total Orders",
      value: dashboard?.total_orders ?? 0,
      icon: ShoppingCart,
      color: "bg-blue-50 text-blue-600",
      note: "All orders received",
    },
    {
      label: "Total Products",
      value: dashboard?.total_products ?? 0,
      icon: Package,
      color: "bg-purple-50 text-purple-600",
      note: "Products in store",
    },
    {
      label: "Total Customers",
      value: dashboard?.total_customers ?? 0,
      icon: Users,
      color: "bg-green-50 text-green-600",
      note: "Registered customers",
    },
    {
      label: "Total Categories",
      value: dashboard?.total_categories ?? 0,
      icon: Tags,
      color: "bg-orange-50 text-orange-600",
      note: "Available categories",
    },
  ];

  const orderOverview = [
    {
      label: "Pending",
      value: dashboard?.order_overview?.pending ?? 0,
      icon: Clock,
      color: "text-amber-600 bg-amber-50",
    },
    {
      label: "Confirmed",
      value: dashboard?.order_overview?.confirmed ?? 0,
      icon: CheckCircle2,
      color: "text-blue-600 bg-blue-50",
    },
    {
      label: "Delivered",
      value: dashboard?.order_overview?.delivered ?? 0,
      icon: Package,
      color: "text-green-600 bg-green-50",
    },
  ];

  const recentOrders = dashboard?.recent_orders ?? [];

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="h-8 w-8 animate-spin text-[#168675]" />
          <p className="text-sm text-gray-500">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (isError && !dashboard) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-4 rounded-2xl border border-gray-100 bg-white p-8 text-center">
        <AlertCircle className="h-12 w-12 text-red-500" />
        <h2 className="text-lg font-semibold text-gray-800">
          Unable to load dashboard
        </h2>
        <p className="text-sm text-gray-500">
          Something went wrong while fetching dashboard data.
        </p>
        <button
          type="button"
          onClick={handleRefresh}
          disabled={refreshing || isFetching}
          className="flex items-center gap-2 rounded-xl bg-[#092e2b] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#168675] disabled:opacity-60"
        >
          <RefreshCw
            className={`h-4 w-4 ${refreshing || isFetching ? "animate-spin" : ""
              }`}
          />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2 text-sm text-gray-500">
            <LayoutDashboard className="h-4 w-4" />
            Admin / Dashboard
          </div>

          <h1 className="text-2xl font-bold text-[#092e2b]">
            Dashboard Overview
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Welcome back! Here&apos;s what&apos;s happening with your store.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={refreshing || isFetching}
          className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:border-[#168675] hover:text-[#168675] disabled:opacity-60"
        >
          <RefreshCw
            className={`h-4 w-4 ${refreshing || isFetching ? "animate-spin" : ""
              }`}
          />
          Refresh
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    {stat.label}
                  </p>
                  <h2 className="mt-3 text-3xl font-bold text-[#092e2b]">
                    {stat.value}
                  </h2>
                </div>

                <div className={`rounded-xl p-3 ${stat.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>

              <p className="mt-4 text-xs text-gray-400">{stat.note}</p>
            </div>
          );
        })}
      </div>

      {/* Revenue and Order Overview */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="rounded-2xl bg-[#092e2b] p-6 text-white shadow-sm lg:col-span-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-white/70">Total Revenue</p>
              <h2 className="mt-3 text-3xl font-bold">
                ₹
                {Number(dashboard?.total_revenue ?? 0).toLocaleString(
                  "en-IN",
                )}
              </h2>
            </div>

            <div className="rounded-xl bg-white/10 p-3">
              <DollarSign className="h-6 w-6 text-[#b8e3d5]" />
            </div>
          </div>

          <div className="mt-6 flex items-center gap-2 text-sm text-[#b8e3d5]">
            <TrendingUp className="h-4 w-4" />
            <span>Overall store revenue</span>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-[#092e2b]">
                Order Overview
              </h2>
              <p className="mt-1 text-xs text-gray-400">
                Current order status summary
              </p>
            </div>

            <ShoppingBag className="h-5 w-5 text-[#168675]" />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {orderOverview.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.label}
                  className="rounded-xl bg-gray-50 p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">
                      {item.label}
                    </span>

                    <div className={`rounded-lg p-2 ${item.color}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>

                  <h3 className="mt-3 text-2xl font-bold text-[#092e2b]">
                    {item.value}
                  </h3>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-[#092e2b]">Recent Orders</h2>
            <p className="mt-1 text-xs text-gray-400">
              Latest orders from your customers
            </p>
          </div>

          <Link
            to="/admin/orders"
            className="flex items-center gap-2 text-sm font-semibold text-[#168675] transition hover:text-[#092e2b]"
          >
            View All Orders
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div className="py-12 text-center">
            <ShoppingBag className="mx-auto h-10 w-10 text-gray-300" />
            <p className="mt-3 text-sm text-gray-500">
              No recent orders found.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
                <tr>
                  <th className="px-5 py-4 font-medium">Order ID</th>
                  <th className="px-5 py-4 font-medium">Customer</th>
                  <th className="px-5 py-4 font-medium">Date</th>
                  <th className="px-5 py-4 font-medium">Amount</th>
                  <th className="px-5 py-4 font-medium">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {recentOrders.map((order) => (
                  <tr
                    key={order.order_id}
                    className="transition hover:bg-gray-50"
                  >
                    <td className="px-5 py-4 text-sm font-semibold text-[#092e2b]">
                      #{order.order_id}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-700">
                      {order.customer}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-500">
                      {new Date(order.date).toLocaleDateString("en-IN")}
                    </td>

                    <td className="px-5 py-4 text-sm font-semibold text-gray-800">
                      ₹{Number(order.amount).toLocaleString("en-IN")}
                    </td>

                    <td className="px-5 py-4">
                      <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium capitalize text-gray-700">
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Link
          to="/admin/products"
          className="group flex items-center justify-between rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:border-[#168675] hover:shadow-md"
        >
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
              <Package className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#092e2b]">
                Manage Products
              </h3>
              <p className="mt-1 text-xs text-gray-400">
                Add and edit products
              </p>
            </div>
          </div>
          <ArrowUpRight className="h-4 w-4 text-gray-400 transition group-hover:text-[#168675]" />
        </Link>

        <Link
          to="/admin/orders"
          className="group flex items-center justify-between rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:border-[#168675] hover:shadow-md"
        >
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <ShoppingCart className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#092e2b]">
                Manage Orders
              </h3>
              <p className="mt-1 text-xs text-gray-400">
                Track customer orders
              </p>
            </div>
          </div>
          <ArrowUpRight className="h-4 w-4 text-gray-400 transition group-hover:text-[#168675]" />
        </Link>

        <Link
          to="/admin/customers"
          className="group flex items-center justify-between rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:border-[#168675] hover:shadow-md"
        >
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-green-50 p-3 text-green-600">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#092e2b]">
                Customers
              </h3>
              <p className="mt-1 text-xs text-gray-400">
                View customer details
              </p>
            </div>
          </div>
          <ArrowUpRight className="h-4 w-4 text-gray-400 transition group-hover:text-[#168675]" />
        </Link>

        <Link
          to="/admin/categories"
          className="group flex items-center justify-between rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:border-[#168675] hover:shadow-md"
        >
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
              <Boxes className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#092e2b]">
                Categories
              </h3>
              <p className="mt-1 text-xs text-gray-400">
                Organize your store
              </p>
            </div>
          </div>
          <ArrowUpRight className="h-4 w-4 text-gray-400 transition group-hover:text-[#168675]" />
        </Link>
      </div>

      <div className="flex items-center justify-between text-xs text-gray-400">
        <span>
          <CalendarDays className="mr-1 inline h-3.5 w-3.5" />
          Dashboard overview
        </span>
        {isFetching && (
          <span className="flex items-center gap-1">
            <RefreshCw className="h-3 w-3 animate-spin" />
            Updating...
          </span>
        )}
        <span className="flex items-center gap-1">
          <ArrowDownRight className="h-3 w-3" />
          ELYORA Admin
        </span>
      </div>
    </div>
  );
};

export default AdminDashboard;
