
import { useEffect, useMemo, useState } from "react";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import type { AxiosError } from "axios";
import { Link, useSearchParams } from "react-router-dom";
import {
  Heart,
  ShoppingBag,
  Search,
  SlidersHorizontal,
  ArrowUpRight,
  LoaderCircle,
  X,
  ChevronDown,
  RotateCcw,
  Check,
  Filter,
} from "lucide-react";

import PageBanner from "../../components/PageBanner";
import Navbar from "../../components/Navbar";
import CartDrawer from "../../components/CartDrawer";
import API from "../../api/axios";

// ==========================================
// TYPES
// ==========================================

interface ApiCollection<T> {
  results?: T[];
}

interface ApiResponse<T> {
  data: T[] | ApiCollection<T>;
}

interface Product {
  id: number | string;
  name: string;
  description?: string | null;
  price: number | string;
  category?: number | string | null;
}

interface Category {
  id: number | string;
  name: string;
}

interface ProductVariant {
  id: number | string;
  product: number | string;
  colour?: string | null;
  size?: string | null;
}

interface ProductImage {
  id: number | string;
  product: number | string;
  image?: string | null;
}

interface InventoryItem {
  id: number | string;
  variant: number | string;
  stock_quantity: number | string;
}

interface Wishlist {
  id: number | string;
  user: number | string;
}

interface WishlistItem {
  id: number | string;
  wishlist: number | string;
  product: number | string;
}

interface Cart {
  id: number | string;
  user: number | string;
}

interface WishlistMutationResult {
  productId: number;
  added: boolean;
  message: string;
}

interface AddToCartVariables {
  productId: number | string;
  productName: string;
  variantId: number | string;
}

interface ApiErrorData {
  detail?: string;
  message?: string;
  [key: string]: unknown;
}

interface MutationContext {
  previousWishlist?: number[];
}

// ==========================================
// HELPERS
// ==========================================

const getList = <T,>(response: ApiResponse<T>): T[] => {
  return Array.isArray(response.data)
    ? response.data
    : response.data?.results || [];
};

const getImageUrl = (path?: string | null): string => {
  if (!path) return "";
  if (path.startsWith("http")) return path;

  return `${API.defaults.baseURL}${path.replace(/^\/+/, "")}`;
};

const getLoggedInUserId = (): number | null => {
  try {
    const token = localStorage.getItem("access");
    if (!token) return null;

    const payload = token.split(".")[1];
    if (!payload) return null;

    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");

    const decoded = JSON.parse(
      atob(normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=")),
    ) as { user_id?: string | number };

    const userId = Number(decoded.user_id);

    return Number.isFinite(userId) ? userId : null;
  } catch {
    return null;
  }
};

const getUserCart = (carts: Cart[]): Cart | null => {
  const userId = getLoggedInUserId();

  return (
    carts.find((cart) => Number(cart.user) === userId) ||
    (carts.length === 1 ? carts[0] : null)
  );
};

const formatPrice = (price: number | string): string =>
  Number(price || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const getErrorMessage = (error: unknown): string => {
  if (error instanceof Error && !("response" in error)) {
    return error.message;
  }

  const axiosError = error as AxiosError<ApiErrorData>;
  const data = axiosError.response?.data;

  if (typeof data?.detail === "string") return data.detail;
  if (typeof data?.message === "string") return data.message;

  if (data && typeof data === "object") {
    for (const value of Object.values(data)) {
      if (typeof value === "string") return value;

      if (Array.isArray(value)) {
        const message = value.find(
          (item): item is string => typeof item === "string",
        );

        if (message) return message;
      }
    }
  }

  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
};

// ==========================================
// PRODUCTS PAGE
// ==========================================

function Products() {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();

  // ==========================================
  // LOCAL STATES
  // ==========================================

  const [search, setSearch] = useState(
    searchParams.get("search") || "",
  );

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedColours, setSelectedColours] = useState<string[]>([]);
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState(0);
  const [inStockOnly, setInStockOnly] = useState(false);

  const [actionMessage, setActionMessage] = useState("");
  const [messageError, setMessageError] = useState(false);

  const searchQuery = searchParams.get("search") || "";

  // ==========================================
  // PRODUCTS QUERY
  // ==========================================

  const {
    data: catalogData,
    isPending: loading,
    isError,
  } = useQuery({
    queryKey: ["products-page"],

    queryFn: async () => {
      const [
        productsResponse,
        imagesResponse,
        variantsResponse,
        inventoryResponse,
        categoriesResponse,
      ] = await Promise.all([
        API.get<ApiCollection<Product> | Product[]>("products/"),
        API.get<ApiCollection<ProductImage> | ProductImage[]>("product-images/"),
        API.get<ApiCollection<ProductVariant> | ProductVariant[]>("product-variants/"),
        API.get<ApiCollection<InventoryItem> | InventoryItem[]>("inventory/"),
        API.get<ApiCollection<Category> | Category[]>("categories/"),
      ]);

      return {
        products: getList(productsResponse),
        images: getList(imagesResponse),
        variants: getList(variantsResponse),
        inventory: getList(inventoryResponse),
        categories: getList(categoriesResponse),
      };
    },
  });

  const products = catalogData?.products ?? [];
  const images = catalogData?.images ?? [];
  const variants = catalogData?.variants ?? [];
  const inventory = catalogData?.inventory ?? [];
  const categories = catalogData?.categories ?? [];

  const error = isError
    ? "Unable to load products. Please try again."
    : "";

  // ==========================================
  // SEARCH URL SYNC
  // ==========================================

  useEffect(() => {
    setSearch(searchQuery);
  }, [searchQuery]);

  const handleSearch = (value: string) => {
    setSearch(value);

    if (value.trim()) {
      setSearchParams({ search: value });
    } else {
      setSearchParams({});
    }
  };

  // ==========================================
  // WISHLIST QUERY
  // ==========================================

  const { data: wishlistedIds = [] } = useQuery<number[]>({
    queryKey: ["products-wishlist"],

    enabled: !!localStorage.getItem("access"),

    queryFn: async () => {
      const [wishlistResponse, itemsResponse] = await Promise.all([
        API.get<ApiCollection<Wishlist> | Wishlist[]>("wishlists/"),
        API.get<ApiCollection<WishlistItem> | WishlistItem[]>("wishlist-items/"),
      ]);

      const wishlists = getList(wishlistResponse);
      const items = getList(itemsResponse);
      const userId = getLoggedInUserId();

      const wishlist =
        wishlists.find((item) => Number(item.user) === userId) ||
        (wishlists.length === 1 ? wishlists[0] : null);

      if (!wishlist) return [];

      return [
        ...new Set(
          items
            .filter(
              (item) => Number(item.wishlist) === Number(wishlist.id),
            )
            .map((item) => Number(item.product)),
        ),
      ];
    },
  });

  // ==========================================
  // DERIVED FILTER DATA
  // ==========================================

  const productCategories = useMemo(
    () => [
      "All",
      ...new Set(
        categories
          .map((category) => category.name)
          .filter((name): name is string => Boolean(name)),
      ),
    ],
    [categories],
  );

  const availableColours = useMemo(
    () =>
      [
        ...new Set(
          variants
            .map((variant) => variant.colour)
            .filter((colour): colour is string => Boolean(colour)),
        ),
      ].sort(),
    [variants],
  );

  const availableSizes = useMemo(
    () =>
      [
        ...new Set(
          variants
            .map((variant) => variant.size)
            .filter((size): size is string => Boolean(size)),
        ),
      ].sort(),
    [variants],
  );

  const highestPrice = useMemo(
    () =>
      Math.max(
        0,
        ...products.map((product) => Number(product.price || 0)),
      ),
    [products],
  );

  useEffect(() => {
    if (products.length > 0 && maxPrice === 0) {
      setMaxPrice(highestPrice);
    }
  }, [products, highestPrice, maxPrice]);

  // ==========================================
  // PRODUCT HELPERS
  // ==========================================

  const getProductVariants = (
    productId: number | string,
  ): ProductVariant[] =>
    variants.filter(
      (variant) => Number(variant.product) === Number(productId),
    );

  const getProductStock = (
    productId: number | string,
  ): number | null => {
    const productVariants = getProductVariants(productId);

    if (!productVariants.length) return null;

    const records = inventory.filter((item) =>
      productVariants.some(
        (variant) => Number(variant.id) === Number(item.variant),
      ),
    );

    if (!records.length) return null;

    return records.reduce(
      (total, item) => total + Number(item.stock_quantity || 0),
      0,
    );
  };

  const getAvailableVariant = (
    productId: number | string,
  ): ProductVariant | undefined => {
    return getProductVariants(productId).find((variant) => {
      const stock = inventory
        .filter(
          (item) => Number(item.variant) === Number(variant.id),
        )
        .reduce(
          (total, item) => total + Number(item.stock_quantity || 0),
          0,
        );

      return stock > 0;
    });
  };

  const getProductImage = (productId: number | string): string => {
    const image = images.find(
      (item) => Number(item.product) === Number(productId),
    );

    return image ? getImageUrl(image.image) : "";
  };

  const getProductCategory = (productId: number | string): string => {
    const product = products.find(
      (item) => Number(item.id) === Number(productId),
    );

    const category = categories.find(
      (item) => Number(item.id) === Number(product?.category),
    );

    return category?.name || "Collection";
  };

  // ==========================================
  // FILTER PRODUCTS
  // ==========================================

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch =
        product.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description
          ?.toLowerCase()
          .includes(searchQuery.toLowerCase());

      const category = categories.find(
        (item) => Number(item.id) === Number(product.category),
      );

      const matchesCategory =
        selectedCategory === "All" ||
        category?.name === selectedCategory;

      const productPrice = Number(product.price || 0);
      const matchesPrice = productPrice <= maxPrice;

      const productVariants = variants.filter(
        (variant) => Number(variant.product) === Number(product.id),
      );

      const matchesColour =
        selectedColours.length === 0 ||
        productVariants.some(
          (variant) =>
            !!variant.colour && selectedColours.includes(variant.colour),
        );

      const matchesSize =
        selectedSizes.length === 0 ||
        productVariants.some(
          (variant) =>
            !!variant.size && selectedSizes.includes(variant.size),
        );

      const stock = getProductStock(product.id);

      const matchesStock =
        !inStockOnly || (stock !== null && stock > 0);

      return (
        matchesSearch &&
        matchesCategory &&
        matchesPrice &&
        matchesColour &&
        matchesSize &&
        matchesStock
      );
    });
  }, [
    products,
    searchQuery,
    categories,
    selectedCategory,
    maxPrice,
    selectedColours,
    selectedSizes,
    inStockOnly,
    variants,
    inventory,
  ]);

  // ==========================================
  // MESSAGE HANDLER
  // ==========================================

  const showMessage = (message: string, isError = false) => {
    setActionMessage(message);
    setMessageError(isError);
  };

  // ==========================================
  // FILTER HANDLERS
  // ==========================================

  const toggleColour = (colour: string) => {
    setSelectedColours((previous) =>
      previous.includes(colour)
        ? previous.filter((item) => item !== colour)
        : [...previous, colour],
    );
  };

  const toggleSize = (size: string) => {
    setSelectedSizes((previous) =>
      previous.includes(size)
        ? previous.filter((item) => item !== size)
        : [...previous, size],
    );
  };

  const clearFilters = () => {
    setSelectedCategory("All");
    setSelectedColours([]);
    setSelectedSizes([]);
    setMaxPrice(highestPrice);
    setInStockOnly(false);
  };

  const activeFilterCount =
    (selectedCategory !== "All" ? 1 : 0) +
    selectedColours.length +
    selectedSizes.length +
    (inStockOnly ? 1 : 0) +
    (maxPrice < highestPrice ? 1 : 0);

  // ==========================================
  // WISHLIST MUTATION
  // ==========================================

  const wishlistMutation = useMutation<
    WishlistMutationResult,
    unknown,
    Product,
    MutationContext
  >({
    mutationFn: async (product) => {
      if (!localStorage.getItem("access")) {
        throw new Error("Please log in to save your favourites.");
      }

      const [wishlistResponse, itemsResponse] = await Promise.all([
        API.get<ApiCollection<Wishlist> | Wishlist[]>("wishlists/"),
        API.get<ApiCollection<WishlistItem> | WishlistItem[]>("wishlist-items/")
      ]);

      const wishlists = getList(wishlistResponse);
      const items = getList(itemsResponse);
      const userId = getLoggedInUserId();

      let wishlist =
        wishlists.find((item) => Number(item.user) === userId) ||
        (wishlists.length === 1 ? wishlists[0] : null);

      if (!wishlist) {
        const createResponse = await API.post<Wishlist>("wishlists/", {});
        wishlist = createResponse.data;
      }

      const existingItems = items.filter(
        (item) =>
          Number(item.wishlist) === Number(wishlist.id) &&
          Number(item.product) === Number(product.id),
      );

      if (existingItems.length > 0) {
        await Promise.all(
          existingItems.map((item) =>
            API.delete(`wishlist-items/${item.id}/`),
          ),
        );

        return {
          productId: Number(product.id),
          added: false,
          message: "Removed from your wishlist.",
        };
      }

      await API.post("wishlist-items/", {
        wishlist: wishlist.id,
        product: Number(product.id),
      });

      return {
        productId: Number(product.id),
        added: true,
        message: "Added to your wishlist!",
      };
    },

    onMutate: async (product) => {
      await queryClient.cancelQueries({
        queryKey: ["products-wishlist"],
      });

      const previousWishlist =
        queryClient.getQueryData<number[]>(["products-wishlist"]);

      const productId = Number(product.id);
      const isCurrentlyWishlisted =
        previousWishlist?.includes(productId);

      queryClient.setQueryData<number[]>(
        ["products-wishlist"],
        (previous = []) =>
          isCurrentlyWishlisted
            ? previous.filter((id) => Number(id) !== productId)
            : [...previous, productId],
      );

      return { previousWishlist };
    },

    onError: (error, _product, context) => {
      if (context?.previousWishlist) {
        queryClient.setQueryData(
          ["products-wishlist"],
          context.previousWishlist,
        );
      }

      console.error("Wishlist error:", error);

      showMessage(getErrorMessage(error), true);
    },

    onSuccess: async (result) => {
      showMessage(result.message);

      await queryClient.invalidateQueries({
        queryKey: ["products-wishlist"],
      });

      await queryClient.invalidateQueries({
        queryKey: ["product-wishlist-status"],
      });
    },
  });

  const handleWishlist = (product: Product) => {
    if (!localStorage.getItem("access")) {
      showMessage("Please log in to save your favourites.", true);
      return;
    }

    showMessage("");
    wishlistMutation.mutate(product);
  };

  // ==========================================
  // ADD TO CART MUTATION
  // ==========================================

  const addToCartMutation = useMutation<
    unknown,
    unknown,
    AddToCartVariables
  >({
    mutationFn: async ({ variantId }) => {
      const cartResponse = await API.get<
        ApiCollection<Cart> | Cart[]
      >("carts/");

      const carts = getList(cartResponse);

      let cart = getUserCart(carts);

      if (!cart) {
        if (carts.length > 0) {
          throw new Error(
            "Unable to identify your cart. Please log out and log in again.",
          );
        }

        const createResponse = await API.post<Cart>("carts/", {});
        cart = createResponse.data;
      }

      if (!cart?.id) {
        throw new Error("Your cart could not be identified.");
      }

      return API.post("cart-items/", {
        cart: cart.id,
        variant: variantId,
        quantity: 1,
      });
    },

    onSuccess: async (_, variables) => {
      await queryClient.invalidateQueries({
        queryKey: ["cart-page"],
      });

      await queryClient.invalidateQueries({
        queryKey: ["checkout-data"],
      });

      window.dispatchEvent(
        new CustomEvent("cartUpdated", {
          detail: { open: true },
        }),
      );

      showMessage(`${variables.productName} added to your cart!`);
    },

    onError: (err) => {
      console.error("Add to cart error:", err);

      showMessage(
        getErrorMessage(err) ||
        "Unable to add this product to your cart.",
        true,
      );
    },
  });

  const handleAddToCart = (product: Product) => {
    if (!localStorage.getItem("access")) {
      showMessage("Please log in to add products to your cart.", true);
      return;
    }

    const selectedVariant = getAvailableVariant(product.id);

    if (!selectedVariant) {
      showMessage(
        "No available variant or stock for this product.",
        true,
      );
      return;
    }

    showMessage("");

    addToCartMutation.mutate({
      productId: product.id,
      productName: product.name,
      variantId: selectedVariant.id,
    });
  };

  // ==========================================
  // FILTER PANEL
  // ==========================================

  const FilterPanel = () => (
    <div className="space-y-7">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={18} className="text-[#1f5c46]" />

          <h2 className="text-base font-bold text-[#10261f]">
            Filters
          </h2>

          {activeFilterCount > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#1f5c46] px-1 text-[10px] font-bold text-white">
              {activeFilterCount}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={clearFilters}
          className="flex items-center gap-1 text-xs font-semibold text-[#1f5c46] hover:text-[#10261f]"
        >
          <RotateCcw size={13} />
          Clear all
        </button>
      </div>

      <div className="h-px bg-[#f4efe4]" />

      {/* Categories */}

      <div>
        <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.15em] text-[#10261f]">
          Categories
        </h3>

        <div className="space-y-3">
          {productCategories.map((category) => (
            <button
              type="button"
              key={category}
              onClick={() => setSelectedCategory(category)}
              className="flex w-full items-center justify-between text-left text-sm transition"
            >
              <span
                className={
                  selectedCategory === category
                    ? "font-bold text-[#1f5c46]"
                    : "text-[#71877f] hover:text-[#1f5c46]"
                }
              >
                {category}
              </span>

              {selectedCategory === category && (
                <Check size={16} className="text-[#1f5c46]" />
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="h-px bg-[#f4efe4]" />

      {/* Price */}

      <div>
        <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.15em] text-[#10261f]">
          Price Range
        </h3>

        <div className="flex items-center justify-between text-xs text-[#71877f]">
          <span>₹0</span>

          <span className="font-bold text-[#1f5c46]">
            ₹{formatPrice(maxPrice)}
          </span>
        </div>

        <input
          type="range"
          min="0"
          max={Math.max(highestPrice, 1)}
          step="1"
          value={Math.min(maxPrice, highestPrice)}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="mt-5 w-full cursor-pointer accent-[#1f5c46]"
        />

        <div className="mt-2 flex justify-between text-[10px] text-[#9aaba3]">
          <span>Minimum</span>
          <span>Maximum</span>
        </div>
      </div>

      <div className="h-px bg-[#f4efe4]" />

      {/* Colours */}

      <div>
        <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.15em] text-[#10261f]">
          Colour
        </h3>

        {availableColours.length ? (
          <div className="space-y-3">
            {availableColours.map((colour) => (
              <label
                key={colour}
                className="flex cursor-pointer items-center gap-3 text-sm text-[#71877f]"
              >
                <input
                  type="checkbox"
                  checked={selectedColours.includes(colour)}
                  onChange={() => toggleColour(colour)}
                  className="h-4 w-4 accent-[#1f5c46]"
                />

                <span className="capitalize">{colour}</span>
              </label>
            ))}
          </div>
        ) : (
          <p className="text-xs text-[#9aaba3]">
            No colour options available.
          </p>
        )}
      </div>

      <div className="h-px bg-[#f4efe4]" />

      {/* Sizes */}

      <div>
        <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.15em] text-[#10261f]">
          Size
        </h3>

        {availableSizes.length ? (
          <div className="flex flex-wrap gap-2">
            {availableSizes.map((size) => (
              <button
                type="button"
                key={size}
                onClick={() => toggleSize(size)}
                className={`min-w-11 rounded-lg border px-3 py-2 text-xs font-semibold transition ${selectedSizes.includes(size)
                    ? "border-[#1f5c46] bg-[#1f5c46] text-white"
                    : "border-[#dfe5d6] bg-white text-[#1f5c46] hover:border-[#1f5c46]"
                  }`}
              >
                {size}
              </button>
            ))}
          </div>
        ) : (
          <p className="text-xs text-[#9aaba3]">
            No size options available.
          </p>
        )}
      </div>

      <div className="h-px bg-[#f4efe4]" />

      {/* Availability */}

      <div>
        <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.15em] text-[#10261f]">
          Availability
        </h3>

        <label className="flex cursor-pointer items-center gap-3 text-sm text-[#71877f]">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="h-4 w-4 accent-[#1f5c46]"
          />
          In-stock products only
        </label>
      </div>

      <div className="rounded-2xl bg-[#f4efe4] p-4">
        <p className="text-xs font-bold text-[#10261f]">
          Discover ELYORA
        </p>

        <p className="mt-2 text-xs leading-5 text-[#71877f]">
          Explore carefully selected products made to complement your everyday.
        </p>
      </div>
    </div>
  );

  // ==========================================
  // MAIN UI
  // ==========================================

  return (
    <>
      <Navbar />
      <PageBanner />
      <CartDrawer />

      <main className="min-h-screen bg-[#f4efe4] text-[#10261f]">
        {/* Hero */}

        <section className="relative overflow-hidden bg-[#10261f] px-5 py-16 text-white sm:px-8 lg:py-20">
          <div className="absolute -right-20 -top-28 h-80 w-80 rounded-full border border-white/10" />
          <div className="absolute -right-5 -top-12 h-56 w-56 rounded-full border border-white/10" />

          <div className="relative mx-auto max-w-7xl">
            <p className="mb-4 text-[10px] font-bold uppercase tracking-[0.4em] text-[#b8e3d5]">
              The ELYORA Collection
            </p>

            <div className="flex flex-col justify-between gap-7 md:flex-row md:items-end">
              <div>
                <h1 className="text-4xl font-light tracking-tight sm:text-5xl lg:text-6xl">
                  Discover your
                  <span className="block font-semibold text-[#b8e3d5]">
                    next favourite.
                  </span>
                </h1>

                <p className="mt-5 max-w-xl text-sm leading-7 text-white/65">
                  Explore our carefully selected collection of everyday
                  essentials and technology.
                </p>
              </div>

              <div className="text-xs tracking-wider text-white/60">
                {products.length} PRODUCTS IN OUR COLLECTION
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1500px] px-5 py-9 sm:px-8 lg:py-12">
          {/* Search */}

          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-md">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#82958e]"
              />

              <input
                value={search}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder="Search products..."
                className="w-full rounded-full border border-[#dfe5d6] bg-white py-3.5 pl-11 pr-5 text-sm outline-none transition focus:border-[#1f5c46] focus:ring-2 focus:ring-[#1f5c46]/10"
              />
            </div>

            {/* Mobile filters button */}

            <button
              type="button"
              onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
              className="flex items-center justify-center gap-2 rounded-full border border-[#dfe5d6] bg-white px-5 py-3 text-sm font-semibold text-[#10261f] lg:hidden"
            >
              <Filter size={17} />
              Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
              <ChevronDown
                size={16}
                className={`transition ${mobileFiltersOpen ? "rotate-180" : ""
                  }`}
              />
            </button>
          </div>

          {/* Mobile filter panel */}

          {mobileFiltersOpen && (
            <div className="mb-8 rounded-2xl border border-[#dfe5d6] bg-white p-5 shadow-sm lg:hidden">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="font-bold">Refine your selection</h2>

                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  aria-label="Close filters"
                >
                  <X size={20} />
                </button>
              </div>

              <FilterPanel />

              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="mt-6 w-full rounded-full bg-[#10261f] py-3 text-sm font-semibold text-white"
              >
                Show {filteredProducts.length} Products
              </button>
            </div>
          )}

          <div className="grid gap-8 lg:grid-cols-[250px_minmax(0,1fr)] xl:grid-cols-[275px_minmax(0,1fr)]">
            {/* Desktop sidebar */}

            <aside className="hidden lg:block">
              <div className="sticky top-6 rounded-2xl border border-[#dfe5d6] bg-white p-6 shadow-[0_8px_35px_rgba(16,46,42,0.035)]">
                <FilterPanel />
              </div>
            </aside>

            {/* Product results */}

            <div className="min-w-0">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#dfe5d6] pb-5">
                <div>
                  <h2 className="text-lg font-bold text-[#10261f]">
                    {selectedCategory === "All"
                      ? "All Products"
                      : selectedCategory}
                  </h2>

                  <p className="mt-1 text-xs text-[#82958e]">
                    Showing {filteredProducts.length} of {products.length}{" "}
                    products
                  </p>
                </div>

                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="text-xs font-semibold text-[#1f5c46] hover:underline"
                  >
                    Clear filters
                  </button>
                )}
              </div>

              {/* Action message */}

              {actionMessage && (
                <div
                  className={`mb-6 rounded-xl border px-5 py-3 text-sm ${messageError
                      ? "border-red-200 bg-red-50 text-red-600"
                      : "border-[#dfe5d6] bg-[#f4efe4] text-[#1f5c46]"
                    }`}
                >
                  {actionMessage}
                </div>
              )}

              {/* Loading */}

              {loading ? (
                <div className="flex min-h-64 items-center justify-center">
                  <LoaderCircle
                    className="animate-spin text-[#1f5c46]"
                    size={32}
                  />
                </div>
              ) : error ? (
                <div className="rounded-2xl bg-white p-10 text-center text-red-600">
                  {error}
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="rounded-2xl border border-[#dfe5d6] bg-white px-6 py-16 text-center">
                  <ShoppingBag
                    className="mx-auto mb-4 text-[#91aaa2]"
                    size={38}
                  />

                  <h3 className="text-lg font-semibold">
                    No products found
                  </h3>

                  <p className="mt-2 text-sm text-[#78918b]">
                    Try changing your filters or search.
                  </p>

                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-6 rounded-full bg-[#10261f] px-6 py-3 text-sm font-semibold text-white"
                  >
                    Clear all filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-x-5 gap-y-9 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                  {filteredProducts.map((product) => {
                    const image = getProductImage(product.id);
                    const stock = getProductStock(product.id);

                    const isWishlisted = wishlistedIds.includes(
                      Number(product.id),
                    );

                    const availableVariant = getAvailableVariant(product.id);

                    const isAddingThisProduct =
                      addToCartMutation.isPending &&
                      Number(addToCartMutation.variables?.productId) ===
                      Number(product.id);

                    const isUpdatingThisWishlist =
                      wishlistMutation.isPending &&
                      Number(wishlistMutation.variables?.id) ===
                      Number(product.id);

                    return (
                      <article key={product.id} className="group min-w-0">
                        {/* Product image */}

                        <div className="relative overflow-hidden rounded-2xl border border-[#f4efe4] bg-white">
                          <Link
                            to={`/products/${product.id}`}
                            className="block"
                          >
                            <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#f4efe4]">
                              {image ? (
                                <img
                                  src={image}
                                  alt={product.name}
                                  loading="lazy"
                                  className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                                  onError={(e) => {
                                    e.currentTarget.style.display = "none";
                                  }}
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center">
                                  <ShoppingBag
                                    size={55}
                                    className="text-[#a5b9b1]"
                                  />
                                </div>
                              )}
                            </div>
                          </Link>

                          {/* Wishlist */}

                          <button
                            type="button"
                            onClick={() => handleWishlist(product)}
                            disabled={isUpdatingThisWishlist}
                            aria-label="Toggle wishlist"
                            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-[#f4efe4] bg-white/95 shadow-sm transition hover:scale-105 disabled:opacity-50"
                          >
                            {isUpdatingThisWishlist ? (
                              <LoaderCircle
                                size={18}
                                className="animate-spin"
                              />
                            ) : (
                              <Heart
                                size={19}
                                className={
                                  isWishlisted
                                    ? "fill-red-500 text-red-500"
                                    : "text-[#1f5c46]"
                                }
                              />
                            )}
                          </button>

                          {/* Stock label */}

                          {stock === 0 && (
                            <span className="absolute bottom-4 left-4 rounded-full bg-[#10261f] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white">
                              Out of stock
                            </span>
                          )}

                          {availableVariant && (
                            <span className="absolute left-4 top-4 rounded-full bg-[#f4efe4] px-3 py-1.5 text-[9px] font-bold uppercase tracking-wider text-[#1f5c46]">
                              Available
                            </span>
                          )}
                        </div>

                        {/* Product information */}

                        <div className="px-1 pt-5">
                          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#1f5c46]">
                            {getProductCategory(product.id)}
                          </p>

                          <Link to={`/products/${product.id}`}>
                            <h3 className="mt-2 line-clamp-1 text-base font-bold text-[#10261f] transition hover:text-[#1f5c46]">
                              {product.name}
                            </h3>
                          </Link>

                          <p className="mt-2 line-clamp-2 min-h-10 text-xs leading-5 text-[#82958e]">
                            {product.description ||
                              "Discover more about this product."}
                          </p>

                          <div className="mt-4 flex items-center justify-between gap-2">
                            <span className="text-lg font-bold text-[#10261f]">
                              ₹{formatPrice(product.price)}
                            </span>

                            <span className="text-[10px] text-[#82958e]">
                              {stock === null
                                ? "Stock unavailable"
                                : stock > 0
                                  ? `${stock} available`
                                  : "Out of stock"}
                            </span>
                          </div>

                          {/* Product actions */}

                          <div className="mt-5 grid grid-cols-[1fr_auto] gap-2">
                            <button
                              type="button"
                              onClick={() => handleAddToCart(product)}
                              disabled={
                                addToCartMutation.isPending ||
                                !availableVariant
                              }
                              className={`flex min-h-11 items-center justify-center gap-2 rounded-full px-3 text-xs font-bold transition ${!availableVariant
                                  ? "cursor-not-allowed bg-[#dfe5d6] text-[#82958e]"
                                  : "bg-[#10261f] text-white hover:bg-[#1f5c46]"
                                }`}
                            >
                              {isAddingThisProduct ? (
                                <LoaderCircle
                                  size={16}
                                  className="animate-spin"
                                />
                              ) : (
                                <ShoppingBag size={16} />
                              )}

                              {isAddingThisProduct
                                ? "Adding..."
                                : availableVariant
                                  ? "Add to Cart"
                                  : "Unavailable"}
                            </button>

                            <Link
                              to={`/products/${product.id}`}
                              aria-label={`View ${product.name}`}
                              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#dfe5d6] bg-white text-[#1f5c46] transition hover:border-[#1f5c46]"
                            >
                              <ArrowUpRight size={19} />
                            </Link>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </section>
      </main>
    </>
  );
}

export default Products;
