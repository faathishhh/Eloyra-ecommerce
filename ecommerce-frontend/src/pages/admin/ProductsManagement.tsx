import { useMemo, useState } from "react";
import type { ChangeEvent } from "react";
import { NavLink } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import type { AxiosError } from "axios";
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Users,
  Truck,
  Search,
  Plus,
  Bell,
  Menu,
  X,
  Eye,
  RefreshCw,
  ChevronDown,
  TrendingUp,
  PackageCheck,
  AlertTriangle,
  Boxes,
  Filter,
  SlidersHorizontal,
  CheckCircle2,
  XCircle,
  MoreHorizontal,
  ImagePlus,
  Tag,
  Layers,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import toast from "react-hot-toast";
import API from "../../api/axios";

const BACKEND_URL = "https://0fxbpgxl-8000.inc1.devtunnels.ms";

interface NavigationItem {
  name: string;
  path: string;
  icon: LucideIcon;
}

interface Product {
  id: number | string;
  name?: string | null;
  category?: string | null;
  category_id?: number | string | null;
  description?: string | null;
  price?: number | string | null;
  image?: string | null;
  stock_quantity?: number | string | null;
  variant_count?: number | string | null;
  [key: string]: unknown;
}

interface ApiList<T> {
  results?: T[];
}

interface ApiErrorData {
  detail?: string;
  message?: string;
}

interface StatCardProps {
  title: string;
  value: number;
  icon: LucideIcon;
  iconBg: string;
  iconColor: string;
  description: string;
}

interface InventoryItemProps {
  label: string;
  value: number;
  color: string;
}

interface SummaryRowProps {
  label: string;
  value: number | string;
}

interface StockBadgeProps {
  status: StockStatus;
}

interface DetailItemProps {
  icon: LucideIcon;
  label: string;
  value: number | string;
}

type StockStatus = "In Stock" | "Low Stock" | "Out of Stock";

const navigation: NavigationItem[] = [
  { name: "Dashboard", path: "/admin", icon: LayoutDashboard },
  { name: "Orders", path: "/admin/orders", icon: ShoppingBag },
  { name: "Products", path: "/admin/products", icon: Package },
  { name: "Customers", path: "/admin/customers", icon: Users },
  { name: "Shipments", path: "/admin/shipments", icon: Truck },
];

const formatCurrency = (
  amount: number | string | null | undefined,
): string => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));
};

const getImageUrl = (
  image: string | null | undefined,
): string | null => {
  if (!image) return null;

  if (
    image.startsWith("http://127.0.0.1:8000") ||
    image.startsWith("http://localhost:8000")
  ) {
    return image.replace(
      /^http:\/\/(127\.0\.0\.1|localhost):8000/,
      BACKEND_URL,
    );
  }

  if (image.startsWith("/")) return `${BACKEND_URL}${image}`;

  return image;
};

const getStockStatus = (
  stock: number | string | null | undefined,
): StockStatus => {
  const quantity = Number(stock || 0);

  if (quantity <= 0) return "Out of Stock";
  if (quantity <= 5) return "Low Stock";

  return "In Stock";
};

export default function ProductsManagement() {
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [stockFilter, setStockFilter] = useState("All");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] =
    useState<Product | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const {
    data: products = [],
    isPending: loading,
    isFetching: refreshing,
    isError,
    error: queryError,
    refetch: fetchProducts,
  } = useQuery<Product[], AxiosError<ApiErrorData>>({
    queryKey: ["admin-products"],
    queryFn: async () => {
      const response = await API.get<Product[] | ApiList<Product>>(
        "dashboard/products/",
      );

      const data = response.data;

      return Array.isArray(data)
        ? data
        : Array.isArray(data?.results)
          ? data.results
          : [];
    },
  });

  const error =
    queryError?.response?.data?.detail ||
    queryError?.response?.data?.message ||
    queryError?.message ||
    "Unable to load products. Please try again.";

  const categories = useMemo(() => {
    const values = products
      .map((product) => product.category)
      .filter((category): category is string => Boolean(category));

    return ["All", ...new Set(values)];
  }, [products]);

  const stats = useMemo(() => {
    const total = products.length;

    const lowStock = products.filter((product) => {
      const stock = Number(product.stock_quantity || 0);
      return stock > 0 && stock <= 5;
    }).length;

    const outOfStock = products.filter(
      (product) => Number(product.stock_quantity || 0) <= 0,
    ).length;

    const totalStock = products.reduce(
      (sum, product) => sum + Number(product.stock_quantity || 0),
      0,
    );

    return { total, lowStock, outOfStock, totalStock };
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        product.name?.toLowerCase().includes(search) ||
        product.category?.toLowerCase().includes(search) ||
        String(product.id).includes(search);

      const matchesCategory =
        categoryFilter === "All" ||
        product.category === categoryFilter;

      const stock = Number(product.stock_quantity || 0);

      const matchesStock =
        stockFilter === "All" ||
        (stockFilter === "In Stock" && stock > 5) ||
        (stockFilter === "Low Stock" && stock > 0 && stock <= 5) ||
        (stockFilter === "Out of Stock" && stock <= 0);

      return matchesSearch && matchesCategory && matchesStock;
    });
  }, [products, searchTerm, categoryFilter, stockFilter]);

  const handleViewProduct = async (product: Product) => {
    setSelectedProduct({
      ...product,
      description: product.description || "",
      price: product.price ?? null,
      category_id: product.category_id ?? null,
    });

    setDetailLoading(true);

    try {
      const response = await API.get<Product>(
        `dashboard/products/${product.id}/`,
      );

      setSelectedProduct((current) =>
        current && Number(current.id) === Number(product.id)
          ? { ...current, ...response.data }
          : current,
      );
    } catch (err) {
      const error = err as AxiosError<ApiErrorData>;

      console.error(
        "Product detail error:",
        error.response?.status,
        error.response?.data,
      );

      toast.error("Unable to load complete product details.");
    } finally {
      setDetailLoading(false);
    }
  };

  const closeDetails = () => {
    setSelectedProduct(null);
    setDetailLoading(false);
  };

  const handleUnavailableAction = (action: string) => {
    toast(
      `${action} is not available because the backend does not currently support it.`,
      { icon: "ℹ️" },
    );
  };

  return (
    <div className="min-h-screen bg-[#F4F7FA] text-slate-800">
      {sidebarOpen && (
        <button
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-[#142435] text-white transition-transform duration-300 lg:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
          <div>
            <h1 className="text-2xl font-bold tracking-[0.18em]">
              ELYORA
            </h1>
            <p className="mt-1 text-[10px] uppercase tracking-[0.25em] text-slate-400">
              Admin Dashboard
            </p>
          </div>

          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-2 text-slate-300 hover:bg-white/10 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-5 py-6">
          <p className="mb-4 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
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
          <div className="rounded-xl bg-white/5 p-4">
            <p className="text-sm font-semibold">ELYORA Store</p>
            <p className="mt-1 text-xs text-slate-400">
              Product Management
            </p>
          </div>
        </div>
      </aside>

      <main className="min-h-screen lg:ml-64">
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-md sm:px-7 lg:px-9">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu size={22} />
            </button>

            <div>
              <h2 className="text-lg font-bold text-[#142435] sm:text-xl">
                Products Management
              </h2>
              <p className="hidden text-xs text-slate-500 sm:block">
                Manage and monitor your product catalogue
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <button
              onClick={() => fetchProducts()}
              disabled={refreshing}
              title="Refresh products"
              className="rounded-xl border border-slate-200 p-2.5 text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={18}
                className={refreshing ? "animate-spin" : ""}
              />
            </button>

            <div className="relative rounded-xl border border-slate-200 p-2.5 text-slate-600">
              <Bell size={18} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#35D1BB]" />
            </div>

            <div className="hidden h-9 w-9 items-center justify-center rounded-full bg-[#142435] text-sm font-semibold text-white sm:flex">
              A
            </div>
          </div>
        </header>

        <div className="space-y-7 p-4 sm:p-7 lg:p-9">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm text-slate-500">
                Dashboard / Products
              </p>
              <h1 className="mt-1 text-2xl font-bold text-[#142435]">
                Product Catalogue
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                View and monitor your store inventory.
              </p>
            </div>

            <button
              onClick={() => handleUnavailableAction("Adding products")}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#142435] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1f5c46]"
            >
              <Plus size={18} />
              Add Product
            </button>
          </div>

          {isError ? (
            <div className="rounded-2xl border border-red-100 bg-white p-8 text-center">
              <AlertTriangle
                className="mx-auto text-rose-500"
                size={32}
              />
              <p className="mt-3 font-semibold text-slate-700">
                Unable to load products
              </p>
              <p className="mt-1 text-sm text-slate-500">{error}</p>
              <button
                onClick={() => fetchProducts()}
                className="mt-5 rounded-xl bg-[#142435] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1f5c46]"
              >
                Try Again
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                  title="Total Products"
                  value={stats.total}
                  icon={Package}
                  iconBg="bg-blue-50"
                  iconColor="text-blue-600"
                  description="Products from database"
                />

                <StatCard
                  title="Total Stock"
                  value={stats.totalStock}
                  icon={Boxes}
                  iconBg="bg-emerald-50"
                  iconColor="text-emerald-600"
                  description="Available stock units"
                />

                <StatCard
                  title="Low Stock"
                  value={stats.lowStock}
                  icon={AlertTriangle}
                  iconBg="bg-amber-50"
                  iconColor="text-amber-600"
                  description="5 units or fewer"
                />

                <StatCard
                  title="Out of Stock"
                  value={stats.outOfStock}
                  icon={XCircle}
                  iconBg="bg-rose-50"
                  iconColor="text-rose-600"
                  description="Products with no stock"
                />
              </div>

              <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 xl:col-span-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-[#142435]">
                        Inventory Overview
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">
                        Current stock status
                      </p>
                    </div>

                    <div className="rounded-xl bg-[#35D1BB]/10 p-3 text-[#1f5c46]">
                      <TrendingUp size={21} />
                    </div>
                  </div>

                  <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-3">
                    <InventoryItem
                      label="In Stock"
                      value={Math.max(
                        0,
                        stats.total - stats.lowStock - stats.outOfStock,
                      )}
                      color="bg-emerald-500"
                    />

                    <InventoryItem
                      label="Low Stock"
                      value={stats.lowStock}
                      color="bg-amber-500"
                    />

                    <InventoryItem
                      label="Out of Stock"
                      value={stats.outOfStock}
                      color="bg-rose-500"
                    />
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-[#142435]">
                        Catalogue Summary
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">
                        Product information
                      </p>
                    </div>

                    <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                      <PackageCheck size={21} />
                    </div>
                  </div>

                  <div className="mt-6 space-y-4">
                    <SummaryRow
                      label="Total products"
                      value={stats.total}
                    />
                    <SummaryRow
                      label="Categories"
                      value={categories.length - 1}
                    />
                    <SummaryRow
                      label="Total stock units"
                      value={stats.totalStock}
                    />
                  </div>
                </div>
              </div>

              <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:p-6 xl:flex-row xl:items-center">
                  <div>
                    <h3 className="font-bold text-[#142435]">
                      All Products
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      {filteredProducts.length} products found
                    </p>
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row">
                    <div className="relative">
                      <Search
                        size={17}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        value={searchTerm}
                        onChange={(e: ChangeEvent<HTMLInputElement>) =>
                          setSearchTerm(e.target.value)
                        }
                        placeholder="Search products..."
                        className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-[#1f5c46] sm:w-56"
                      />
                    </div>

                    <div className="relative">
                      <Filter
                        size={16}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <select
                        value={categoryFilter}
                        onChange={(e) =>
                          setCategoryFilter(e.target.value)
                        }
                        className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-9 text-sm outline-none focus:border-[#1f5c46] sm:w-48"
                      >
                        {categories.map((category) => (
                          <option key={category} value={category}>
                            {category === "All"
                              ? "All Categories"
                              : category}
                          </option>
                        ))}
                      </select>

                      <ChevronDown
                        size={15}
                        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                    </div>

                    <div className="relative">
                      <SlidersHorizontal
                        size={16}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <select
                        value={stockFilter}
                        onChange={(e) =>
                          setStockFilter(e.target.value)
                        }
                        className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-9 text-sm outline-none focus:border-[#1f5c46] sm:w-44"
                      >
                        <option value="All">All Stock</option>
                        <option value="In Stock">In Stock</option>
                        <option value="Low Stock">Low Stock</option>
                        <option value="Out of Stock">Out of Stock</option>
                      </select>

                      <ChevronDown
                        size={15}
                        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                    </div>
                  </div>
                </div>

                {loading ? (
                  <div className="flex min-h-72 flex-col items-center justify-center gap-3">
                    <RefreshCw
                      size={30}
                      className="animate-spin text-[#1f5c46]"
                    />
                    <p className="text-sm text-slate-500">
                      Loading products...
                    </p>
                  </div>
                ) : filteredProducts.length === 0 ? (
                  <div className="flex min-h-72 flex-col items-center justify-center px-5 text-center">
                    <Package size={40} className="text-slate-300" />
                    <p className="mt-3 font-semibold text-slate-700">
                      No products found
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      Try changing your search or filters.
                    </p>
                    <button
                      onClick={() => {
                        setSearchTerm("");
                        setCategoryFilter("All");
                        setStockFilter("All");
                      }}
                      className="mt-4 text-sm font-semibold text-[#1f5c46] hover:underline"
                    >
                      Clear Filters
                    </button>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[850px] text-left">
                      <thead className="bg-[#F8FAFC]">
                        <tr className="text-[11px] uppercase tracking-wider text-slate-500">
                          <th className="px-6 py-4 font-semibold">
                            Product
                          </th>
                          <th className="px-6 py-4 font-semibold">
                            Category
                          </th>
                          <th className="px-6 py-4 font-semibold">
                            Variants
                          </th>
                          <th className="px-6 py-4 font-semibold">
                            Stock
                          </th>
                          <th className="px-6 py-4 font-semibold">
                            Status
                          </th>
                          <th className="px-6 py-4 text-right font-semibold">
                            Actions
                          </th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-100">
                        {filteredProducts.map((product) => {
                          const stock = Number(
                            product.stock_quantity || 0,
                          );
                          const status = getStockStatus(stock);
                          const imageUrl = getImageUrl(product.image);

                          return (
                            <tr
                              key={product.id}
                              className="transition hover:bg-slate-50/70"
                            >
                              <td className="px-6 py-4">
                                <div className="flex items-center gap-3">
                                  <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-slate-50">
                                    {imageUrl ? (
                                      <img
                                        src={imageUrl}
                                        alt={product.name || "Product"}
                                        className="h-full w-full object-cover"
                                        onError={(e) => {
                                          e.currentTarget.style.display =
                                            "none";
                                        }}
                                      />
                                    ) : (
                                      <ImagePlus
                                        size={20}
                                        className="text-slate-300"
                                      />
                                    )}
                                  </div>

                                  <div>
                                    <p className="text-sm font-semibold text-[#142435]">
                                      {product.name || "Unnamed Product"}
                                    </p>
                                    <p className="mt-1 text-xs text-slate-400">
                                      ID: #{product.id}
                                    </p>
                                  </div>
                                </div>
                              </td>

                              <td className="px-6 py-4">
                                <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
                                  {product.category || "Uncategorized"}
                                </span>
                              </td>

                              <td className="px-6 py-4 text-sm text-slate-600">
                                {product.variant_count ?? "—"}
                              </td>

                              <td className="px-6 py-4">
                                <p className="text-sm font-semibold text-[#142435]">
                                  {stock}
                                </p>
                                <p className="mt-1 text-xs text-slate-400">
                                  units
                                </p>
                              </td>

                              <td className="px-6 py-4">
                                <StockBadge status={status} />
                              </td>

                              <td className="px-6 py-4">
                                <div className="flex justify-end gap-2">
                                  <button
                                    onClick={() =>
                                      handleViewProduct(product)
                                    }
                                    title="View product"
                                    className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:border-[#1f5c46] hover:bg-[#1f5c46] hover:text-white"
                                  >
                                    <Eye size={16} />
                                  </button>

                                  <button
                                    onClick={() =>
                                      handleUnavailableAction(
                                        "Editing products",
                                      )
                                    }
                                    title="Editing is not available yet"
                                    className="rounded-lg border border-slate-200 p-2 text-slate-300"
                                  >
                                    <MoreHorizontal size={16} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}

                {!loading && products.length > 0 && (
                  <div className="flex flex-col justify-between gap-3 border-t border-slate-100 px-6 py-4 text-xs text-slate-500 sm:flex-row sm:items-center">
                    <p>
                      Showing {filteredProducts.length} of{" "}
                      {products.length} products
                    </p>

                    <button
                      onClick={() => fetchProducts()}
                      disabled={refreshing}
                      className="flex items-center gap-2 font-semibold text-[#1f5c46] hover:underline disabled:opacity-50"
                    >
                      <RefreshCw
                        size={14}
                        className={refreshing ? "animate-spin" : ""}
                      />
                      Refresh Catalogue
                    </button>
                  </div>
                )}
              </section>

              <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
                <AlertTriangle
                  size={19}
                  className="mt-0.5 shrink-0 text-amber-600"
                />

                <div>
                  <p className="text-sm font-semibold text-amber-900">
                    Product editing is currently unavailable
                  </p>
                  <p className="mt-1 text-xs leading-5 text-amber-800">
                    Your current backend supports viewing products only.
                    Adding, editing and deleting products will require
                    additional API endpoints.
                  </p>
                </div>
              </div>
            </>
          )}
        </div>
      </main>

      {selectedProduct && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-[#142435]/60 p-4 backdrop-blur-sm"
          onClick={closeDetails}
        >
          <div
            className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h3 className="text-lg font-bold text-[#142435]">
                  Product Details
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Product ID: #{selectedProduct.id}
                </p>
              </div>

              <button
                onClick={closeDetails}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>

            {detailLoading ? (
              <div className="flex min-h-64 items-center justify-center">
                <RefreshCw
                  size={28}
                  className="animate-spin text-[#1f5c46]"
                />
              </div>
            ) : (
              <div className="p-6">
                <div className="flex flex-col gap-6 sm:flex-row">
                  <div className="flex h-48 w-full shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-100 bg-slate-50 sm:w-48">
                    {getImageUrl(selectedProduct.image) ? (
                      <img
                        src={getImageUrl(selectedProduct.image) ?? ""}
                        alt={selectedProduct.name || "Product"}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <ImagePlus
                        size={40}
                        className="text-slate-300"
                      />
                    )}
                  </div>

                  <div className="flex-1">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#1f5c46]">
                      Product #{selectedProduct.id}
                    </p>

                    <h4 className="mt-2 text-2xl font-bold text-[#142435]">
                      {selectedProduct.name}
                    </h4>

                    <p className="mt-2 text-sm text-slate-500">
                      {selectedProduct.category || "Uncategorized"}
                    </p>

                    <div className="mt-5">
                      <p className="text-xs text-slate-400">
                        Product Price
                      </p>
                      <p className="mt-1 text-xl font-bold text-[#1f5c46]">
                        {selectedProduct.price !== null &&
                          selectedProduct.price !== undefined
                          ? formatCurrency(selectedProduct.price)
                          : "Not available"}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <DetailItem
                    icon={Tag}
                    label="Category"
                    value={selectedProduct.category || "—"}
                  />

                  <DetailItem
                    icon={Layers}
                    label="Category ID"
                    value={selectedProduct.category_id ?? "—"}
                  />

                  <DetailItem
                    icon={Boxes}
                    label="Total Variants"
                    value={
                      selectedProduct.variant_count ?? "Not available"
                    }
                  />

                  <DetailItem
                    icon={Package}
                    label="Available Stock"
                    value={
                      selectedProduct.stock_quantity ?? "Not available"
                    }
                  />
                </div>

                <div className="mt-5 rounded-xl bg-slate-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Description
                  </p>
                  <p className="mt-2 text-sm leading-6 text-slate-700">
                    {selectedProduct.description ||
                      "No description available."}
                  </p>
                </div>

                <div className="mt-6 flex justify-end">
                  <button
                    onClick={closeDetails}
                    className="rounded-xl bg-[#142435] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1f5c46]"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({
  title,
  value,
  icon: Icon,
  iconBg,
  iconColor,
  description,
}: StatCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-1 hover:shadow-lg">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h3 className="mt-3 text-3xl font-bold text-[#142435]">
            {value}
          </h3>
          <p className="mt-2 text-xs text-slate-400">{description}</p>
        </div>

        <div className={`rounded-xl p-3 ${iconBg} ${iconColor}`}>
          <Icon size={22} />
        </div>
      </div>
    </div>
  );
}

function InventoryItem({
  label,
  value,
  color,
}: InventoryItemProps) {
  return (
    <div>
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">{label}</p>
        <p className="text-lg font-bold text-[#142435]">{value}</p>
      </div>

      <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full ${color}`}
          style={{ width: `${value > 0 ? 100 : 0}%` }}
        />
      </div>
    </div>
  );
}

function SummaryRow({ label, value }: SummaryRowProps) {
  return (
    <div className="flex items-center justify-between border-b border-slate-100 pb-3 last:border-0 last:pb-0">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="text-sm font-bold text-[#142435]">{value}</p>
    </div>
  );
}

function StockBadge({ status }: StockBadgeProps) {
  const styles: Record<StockStatus, string> = {
    "In Stock": "bg-emerald-50 text-emerald-700",
    "Low Stock": "bg-amber-50 text-amber-700",
    "Out of Stock": "bg-rose-50 text-rose-700",
  };

  const Icon =
    status === "In Stock"
      ? CheckCircle2
      : status === "Low Stock"
        ? AlertTriangle
        : XCircle;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${styles[status]}`}
    >
      <Icon size={13} />
      {status}
    </span>
  );
}

function DetailItem({ icon: Icon, label, value }: DetailItemProps) {
  return (
    <div className="rounded-xl border border-slate-100 p-4">
      <div className="flex items-center gap-2 text-slate-400">
        <Icon size={15} />
        <p className="text-xs">{label}</p>
      </div>
      <p className="mt-2 text-sm font-bold text-[#142435]">{value}</p>
    </div>
  );
}