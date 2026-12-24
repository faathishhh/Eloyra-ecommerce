
import { useEffect, useMemo, useState } from "react";
import type { ChangeEvent } from "react";
import type { AxiosError } from "axios";

import {
  Package,
  Search,
  Plus,
  Bell,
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

import {
  useAdminProducts,
  useAdminProductDetails,
} from "../../service/admin/products/useProducts";

import type {
  Product,
  ProductVariant,
  StockStatus,
  ApiErrorData,
} from "../../service/admin/products/types";

const BACKEND_URL = "https://0fxbpgxl-8000.inc1.devtunnels.ms";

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

  if (image.startsWith("/")) {
    return `${BACKEND_URL}${image}`;
  }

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

const getVariantCount = (
  variants: number | ProductVariant[] | undefined,
): number => {
  if (typeof variants === "number") return variants;

  return Array.isArray(variants) ? variants.length : 0;
};

const getApiErrorMessage = (error: unknown): string => {
  const apiError = error as AxiosError<ApiErrorData>;

  return (
    apiError.response?.data?.detail ||
    apiError.response?.data?.message ||
    apiError.message ||
    "Unable to load products. Please try again."
  );
};

export default function ProductsManagement() {
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [stockFilter, setStockFilter] = useState("All");

  const [selectedProduct, setSelectedProduct] =
    useState<Product | null>(null);

  // Products list query
  const {
    data,
    isPending: loading,
    isFetching: refreshing,
    isError,
    error: queryError,
    refetch: fetchProducts,
  } = useAdminProducts();

  // Product details query
  const {
    data: productDetails,
    isPending: detailLoading,
    isError: detailIsError,
    error: detailError,
  } = useAdminProductDetails(selectedProduct?.id ?? null);

  // Display product details merged with the selected list item
  const displayedProduct: Product | null = selectedProduct
    ? {
      ...selectedProduct,
      ...(productDetails ?? {}),
    }
    : null;

  // Handle product detail loading errors
  useEffect(() => {
    if (detailIsError && selectedProduct) {
      const apiError = detailError as AxiosError<ApiErrorData>;

      console.error(
        "Product detail error:",
        apiError.response?.status,
        apiError.response?.data,
      );

      toast.error("Unable to load complete product details.");
    }
  }, [detailIsError, detailError, selectedProduct]);

  const products = data?.products ?? [];

  const error = getApiErrorMessage(queryError);

  const categories = useMemo(() => {
    const values = products
      .map((product) => product.category)
      .filter((category) => Boolean(category));

    return ["All", ...new Set(values)];
  }, [products]);

  const stats = {
    total: data?.total_products ?? 0,
    totalStock: data?.total_stock ?? 0,
    lowStock: data?.low_stock_products ?? 0,
    outOfStock: data?.out_of_stock_products ?? 0,
    inStock: data?.inventory_overview?.in_stock_products ?? 0,
    categoryCount: data?.catalogue_summary?.category_count ?? 0,
  };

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

      const stock = Number(product.stock || 0);

      const matchesStock =
        stockFilter === "All" ||
        (stockFilter === "In Stock" && stock > 5) ||
        (stockFilter === "Low Stock" &&
          stock > 0 &&
          stock <= 5) ||
        (stockFilter === "Out of Stock" && stock <= 0);

      return matchesSearch && matchesCategory && matchesStock;
    });
  }, [products, searchTerm, categoryFilter, stockFilter]);

  const handleViewProduct = (product: Product) => {
    setSelectedProduct(product);
  };

  const closeDetails = () => {
    setSelectedProduct(null);
  };

  const handleUnavailableAction = (action: string) => {
    toast(
      `${action} is not available because the backend does not currently support it.`,
      { icon: "ℹ️" },
    );
  };

  const selectedImage =
    displayedProduct?.images?.[0]?.image_url ||
    displayedProduct?.image ||
    null;

  return (
    <div className="min-h-screen bg-[#F4F7FA] text-slate-800">
      <main className="min-h-screen">
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-md sm:px-7 lg:px-9">
          <div>
            <h2 className="text-lg font-bold text-[#142435] sm:text-xl">
              Products Management
            </h2>
            <p className="hidden text-xs text-slate-500 sm:block">
              Manage and monitor your product catalogue
            </p>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <button
              type="button"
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
              type="button"
              onClick={() =>
                handleUnavailableAction("Adding products")
              }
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

              <p className="mt-1 text-sm text-slate-500">
                {error}
              </p>

              <button
                type="button"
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
                      value={stats.inStock}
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
                      value={stats.categoryCount}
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
                        onChange={(
                          e: ChangeEvent<HTMLInputElement>,
                        ) => setSearchTerm(e.target.value)}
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
                        <option value="Out of Stock">
                          Out of Stock
                        </option>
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
                    <Package
                      size={40}
                      className="text-slate-300"
                    />

                    <p className="mt-3 font-semibold text-slate-700">
                      No products found
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      Try changing your search or filters.
                    </p>

                    <button
                      type="button"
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
                          const stock = Number(product.stock || 0);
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
                                {getVariantCount(product.variants)}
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
                                    type="button"
                                    onClick={() =>
                                      handleViewProduct(product)
                                    }
                                    title="View product"
                                    className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:border-[#1f5c46] hover:bg-[#1f5c46] hover:text-white"
                                  >
                                    <Eye size={16} />
                                  </button>

                                  <button
                                    type="button"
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
                      type="button"
                      onClick={() => fetchProducts()}
                      disabled={refreshing}
                      className="flex items-center gap-2 font-semibold text-[#1f5c46] hover:underline disabled:opacity-50"
                    >
                      <RefreshCw
                        size={14}
                        className={
                          refreshing ? "animate-spin" : ""
                        }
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
                    Your current backend supports viewing products
                    only. Adding, editing and deleting products will
                    require additional API endpoints.
                  </p>
                </div>
              </div>
            </>
          )}
        </div>
      </main>

      {selectedProduct && displayedProduct && (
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
                  Product ID: #{displayedProduct.id}
                </p>
              </div>

              <button
                type="button"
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
              <div className="max-h-[75vh] overflow-y-auto p-6">
                <div className="flex flex-col gap-6 sm:flex-row">
                  <div className="flex h-48 w-full shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-100 bg-slate-50 sm:w-48">
                    {getImageUrl(selectedImage) ? (
                      <img
                        src={getImageUrl(selectedImage) ?? ""}
                        alt={displayedProduct.name || "Product"}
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
                      Product #{displayedProduct.id}
                    </p>

                    <h4 className="mt-2 text-2xl font-bold text-[#142435]">
                      {displayedProduct.name}
                    </h4>

                    <p className="mt-2 text-sm text-slate-500">
                      {displayedProduct.category || "Uncategorized"}
                    </p>

                    <div className="mt-5">
                      <p className="text-xs text-slate-400">
                        Product Price
                      </p>

                      <p className="mt-1 text-xl font-bold text-[#1f5c46]">
                        {displayedProduct.price !== null &&
                          displayedProduct.price !== undefined
                          ? formatCurrency(displayedProduct.price)
                          : "Not available"}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <DetailItem
                    icon={Tag}
                    label="Category"
                    value={displayedProduct.category || "—"}
                  />

                  <DetailItem
                    icon={Layers}
                    label="Product Slug"
                    value={displayedProduct.slug || "—"}
                  />

                  <DetailItem
                    icon={Boxes}
                    label="Total Variants"
                    value={getVariantCount(displayedProduct.variants)}
                  />

                  <DetailItem
                    icon={Package}
                    label="Available Stock"
                    value={displayedProduct.stock ?? 0}
                  />

                  <DetailItem
                    icon={CheckCircle2}
                    label="Product Status"
                    value={displayedProduct.status || "—"}
                  />

                  <DetailItem
                    icon={PackageCheck}
                    label="Active"
                    value={
                      displayedProduct.is_active ? "Yes" : "No"
                    }
                  />
                </div>

                <div className="mt-5 rounded-xl bg-slate-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Description
                  </p>

                  <p className="mt-2 text-sm leading-6 text-slate-700">
                    {displayedProduct.description ||
                      "No description available."}
                  </p>
                </div>

                {Array.isArray(displayedProduct.variants) &&
                  displayedProduct.variants.length > 0 && (
                    <div className="mt-6">
                      <h4 className="font-bold text-[#142435]">
                        Product Variants
                      </h4>

                      <div className="mt-3 overflow-x-auto rounded-xl border border-slate-100">
                        <table className="w-full min-w-[450px] text-left">
                          <thead className="bg-slate-50">
                            <tr className="text-xs text-slate-500">
                              <th className="px-4 py-3">Variant</th>
                              <th className="px-4 py-3">SKU</th>
                              <th className="px-4 py-3">Price</th>
                              <th className="px-4 py-3">Stock</th>
                            </tr>
                          </thead>

                          <tbody className="divide-y divide-slate-100">
                            {displayedProduct.variants.map(
                              (variant) => (
                                <tr key={variant.id}>
                                  <td className="px-4 py-3 text-sm font-medium text-slate-700">
                                    {variant.name ||
                                      `Variant ${variant.id}`}
                                  </td>

                                  <td className="px-4 py-3 text-sm text-slate-500">
                                    {variant.sku || "—"}
                                  </td>

                                  <td className="px-4 py-3 text-sm text-slate-700">
                                    {variant.price !== null &&
                                      variant.price !== undefined
                                      ? formatCurrency(variant.price)
                                      : "—"}
                                  </td>

                                  <td className="px-4 py-3 text-sm font-semibold text-slate-700">
                                    {variant.stock}
                                  </td>
                                </tr>
                              ),
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                <div className="mt-6 flex justify-end">
                  <button
                    type="button"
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
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <h3 className="mt-3 text-3xl font-bold text-[#142435]">
            {value}
          </h3>

          <p className="mt-2 text-xs text-slate-400">
            {description}
          </p>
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

        <p className="text-lg font-bold text-[#142435]">
          {value}
        </p>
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

function SummaryRow({
  label,
  value,
}: SummaryRowProps) {
  return (
    <div className="flex items-center justify-between border-b border-slate-100 pb-3 last:border-0 last:pb-0">
      <p className="text-sm text-slate-500">{label}</p>

      <p className="text-sm font-bold text-[#142435]">
        {value}
      </p>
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

function DetailItem({
  icon: Icon,
  label,
  value,
}: DetailItemProps) {
  return (
    <div className="rounded-xl border border-slate-100 p-4">
      <div className="flex items-center gap-2 text-slate-400">
        <Icon size={15} />
        <p className="text-xs">{label}</p>
      </div>

      <p className="mt-2 break-words text-sm font-bold text-[#142435]">
        {value}
      </p>
    </div>
  );
}
