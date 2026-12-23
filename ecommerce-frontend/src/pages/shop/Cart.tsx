
import { useState } from "react";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import type { AxiosResponse, AxiosError } from "axios";
import { Link } from "react-router-dom";

import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowLeft,
  LoaderCircle,
  ShoppingCart,
  ShieldCheck,
  Truck,
  ArrowRight,
  PackageCheck,
  RefreshCw,
} from "lucide-react";

import Navbar from "../../components/Navbar";
import PageBanner from "../../components/PageBanner";
import API from "../../api/axios";

interface ApiError {
  detail?: string;
}

interface ApiList<T> {
  results?: T[];
}

interface CartData {
  id: number;
  user: number | string;
}

interface CartItem {
  id: number;
  cart: number | string;
  variant: number | string;
  quantity: number | string;
}

interface Product {
  id: number;
  name: string;
  price: number | string;
}

interface Variant {
  id: number;
  product: number | string;
  colour?: string | null;
  size?: string | null;
  sku?: string | null;
}

interface ProductImage {
  product: number | string;
  image?: string | null;
}

interface CartDisplayItem extends CartItem {
  variantDetails: Variant | null;
  productDetails: Product | null;
  image: string;
}

interface UpdateQuantityVariables {
  itemId: number;
  quantity: number;
}

const getList = <T,>(
  response: AxiosResponse<T[] | ApiList<T>>,
): T[] => {
  const data = response.data;

  return Array.isArray(data) ? data : data.results || [];
};

const getLoggedInUserId = (): number | null => {
  try {
    const token = localStorage.getItem("access");

    if (!token) return null;

    const payload = token.split(".")[1];

    if (!payload) return null;

    const decoded = JSON.parse(
      atob(payload.replace(/-/g, "+").replace(/_/g, "/")),
    );

    return Number(decoded.user_id);
  } catch {
    return null;
  }
};

const getImageUrl = (path?: string | null): string => {
  if (!path) return "";

  if (path.startsWith("http")) return path;

  return `${API.defaults.baseURL}${path.replace(/^\/+/, "")}`;
};

const fetchCart = async (): Promise<CartDisplayItem[]> => {
  const [cartRes, cartItemsRes, productsRes, variantsRes, imagesRes] =
    await Promise.all([
      API.get<CartData[] | ApiList<CartData>>("carts/"),
      API.get<CartItem[] | ApiList<CartItem>>("cart-items/"),
      API.get<Product[] | ApiList<Product>>("products/"),
      API.get<Variant[] | ApiList<Variant>>("product-variants/"),
      API.get<ProductImage[] | ApiList<ProductImage>>("product-images/"),
    ]);

  const carts = getList(cartRes);
  const allItems = getList(cartItemsRes);
  const products = getList(productsRes);
  const variants = getList(variantsRes);
  const images = getList(imagesRes);

  const userId = getLoggedInUserId();

  const customerCart =
    carts.find((cart) => Number(cart.user) === userId) ||
    (carts.length === 1 ? carts[0] : null);

  if (!customerCart) return [];

  return allItems
    .filter((item) => Number(item.cart) === Number(customerCart.id))
    .map((item): CartDisplayItem => {
      const variant =
        variants.find(
          (v) => Number(v.id) === Number(item.variant),
        ) || null;

      const product =
        products.find(
          (p) => Number(p.id) === Number(variant?.product),
        ) || null;

      const productImage = images.find(
        (image) => Number(image.product) === Number(product?.id),
      );

      return {
        ...item,
        variantDetails: variant,
        productDetails: product,
        image: productImage?.image || "",
      };
    })
    .filter(
      (item): item is CartDisplayItem =>
        item.productDetails !== null,
    );
};

function Cart() {
  const queryClient = useQueryClient();

  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const {
    data: cartItems = [],
    isPending: loading,
    isError,
    error: queryError,
    refetch: refreshCart,
    isFetching,
  } = useQuery({
    queryKey: ["cart-page"],
    queryFn: fetchCart,
  });

  const error = isError
    ? (queryError as AxiosError<ApiError>)?.response?.data?.detail ||
      "Unable to load your cart. Please try again."
    : "";

  const updateQuantityMutation = useMutation({
    mutationFn: async ({
      itemId,
      quantity,
    }: UpdateQuantityVariables) => {
      await API.patch(`cart-items/${itemId}/`, { quantity });
      return { itemId, quantity };
    },

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["cart-page"],
      });

      window.dispatchEvent(new Event("cartUpdated"));
    },

    onError: (err: AxiosError) => {
      console.error(
        "Quantity Update Error:",
        err.response?.data || err,
      );

      alert("Unable to update quantity. Please try again.");
    },

    onSettled: () => setUpdatingId(null),
  });

  const removeItemMutation = useMutation({
    mutationFn: async (itemId: number) => {
      await API.delete(`cart-items/${itemId}/`);
      return itemId;
    },

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["cart-page"],
      });

      window.dispatchEvent(new Event("cartUpdated"));
    },

    onError: (err: AxiosError) => {
      console.error(
        "Remove Cart Item Error:",
        err.response?.data || err,
      );

      alert("Unable to remove this product.");
    },

    onSettled: () => setUpdatingId(null),
  });

  const updateQuantity = (
    item: CartDisplayItem,
    newQuantity: number,
  ) => {
    if (
      newQuantity < 1 ||
      updateQuantityMutation.isPending ||
      removeItemMutation.isPending
    ) {
      return;
    }

    setUpdatingId(item.id);

    updateQuantityMutation.mutate({
      itemId: item.id,
      quantity: newQuantity,
    });
  };

  const removeItem = (itemId: number) => {
    if (
      updateQuantityMutation.isPending ||
      removeItemMutation.isPending
    ) {
      return;
    }

    setUpdatingId(itemId);
    removeItemMutation.mutate(itemId);
  };

  const subtotal = cartItems.reduce(
    (total, item) =>
      total +
      Number(item.productDetails?.price || 0) *
        Number(item.quantity || 0),
    0,
  );

  const totalQuantity = cartItems.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0,
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8faf8]">
        <Navbar />
        <PageBanner />

        <div className="flex min-h-[65vh] flex-col items-center justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#f4efe4]">
            <LoaderCircle
              size={30}
              className="animate-spin text-[#1f5c46]"
            />
          </div>

          <h2 className="mt-6 text-lg font-semibold text-[#10261f]">
            Preparing your shopping bag
          </h2>

          <p className="mt-2 text-sm text-gray-400">
            Just a moment...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8faf8]">
      <Navbar />
      <PageBanner />

      <section className="bg-[#10261f]">
        <div className="mx-auto max-w-7xl px-6 py-12 md:px-12 md:py-16 lg:px-20">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#b8e3d5]">
            ELYORA / SHOPPING BAG
          </p>

          <div className="mt-4 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <h1 className="font-serif text-4xl text-white md:text-5xl">
                Your shopping bag
                <span className="text-[#b8e3d5]">.</span>
              </h1>

              <p className="mt-4 text-sm text-white/60">
                Review your selections and get ready to discover more.
              </p>
            </div>

            <div className="flex items-center gap-3 text-white/80">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10">
                <ShoppingBag size={22} />
              </div>

              <div>
                <p className="text-2xl font-semibold text-white">
                  {totalQuantity}
                </p>

                <p className="text-xs text-white/50">
                  Items in your bag
                </p>
              </div>
            </div>
          </div>

          <div className="mt-10 flex max-w-md items-center gap-3">
            <div className="h-1 flex-1 rounded-full bg-[#b8e3d5]" />
            <div className="h-1 flex-1 rounded-full bg-white/20" />
            <div className="h-1 flex-1 rounded-full bg-white/20" />
          </div>

          <div className="mt-3 flex max-w-md justify-between text-[10px] font-medium uppercase tracking-wider">
            <span className="text-[#b8e3d5]">Shopping bag</span>
            <span className="text-white/40">Checkout</span>
            <span className="text-white/40">Confirmation</span>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-6 py-12 md:px-12 lg:px-20">
        {error && (
          <div className="mb-8 flex flex-col gap-3 rounded-2xl border border-red-100 bg-red-50 p-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-red-600">{error}</p>

            <button
              type="button"
              onClick={() => refreshCart()}
              disabled={isFetching}
              className="inline-flex items-center gap-2 text-sm font-semibold text-red-700 disabled:opacity-50"
            >
              <RefreshCw
                size={15}
                className={isFetching ? "animate-spin" : ""}
              />
              {isFetching ? "Loading..." : "Try again"}
            </button>
          </div>
        )}

        {!error && cartItems.length === 0 ? (
          <div className="rounded-3xl border border-[#dfe5d6] bg-white px-6 py-20 text-center shadow-sm">
            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-[#f4efe4]">
              <ShoppingCart
                size={40}
                strokeWidth={1.3}
                className="text-[#1f5c46]"
              />
            </div>

            <p className="mt-8 text-xs font-semibold uppercase tracking-[0.25em] text-[#1f5c46]">
              Nothing here yet
            </p>

            <h2 className="mt-3 font-serif text-3xl text-[#10261f]">
              Your bag is waiting.
            </h2>

            <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-gray-500">
              Explore our collection and find something special to make
              your everyday a little better.
            </p>

            <Link
              to="/products"
              className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#10261f] px-8 py-4 text-sm font-semibold text-white transition hover:bg-[#1f5c46]"
            >
              <ShoppingBag size={17} />
              Explore Collection
              <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          cartItems.length > 0 && (
            <>
              <div className="mb-9 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#1f5c46]">
                    Your selections
                  </p>

                  <h2 className="mt-2 text-2xl font-semibold text-[#10261f]">
                    Shopping bag
                  </h2>
                </div>

                <Link
                  to="/products"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#1f5c46] transition hover:text-[#10261f]"
                >
                  <ArrowLeft size={16} />
                  Continue shopping
                </Link>
              </div>

              <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
                <div className="space-y-5 lg:col-span-2">
                  {cartItems.map((item) => (
                    <div
                      key={item.id}
                      className="group rounded-2xl border border-[#e8eee9] bg-white p-4 shadow-sm transition hover:shadow-md sm:p-6"
                    >
                      <div className="flex flex-col gap-5 sm:flex-row">
                        <div className="relative flex h-52 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#f4efe4] sm:h-40 sm:w-40">
                          {item.image ? (
                            <img
                              src={getImageUrl(item.image)}
                              alt={item.productDetails!.name}
                              className="h-full w-full object-contain p-5 transition duration-500 group-hover:scale-105"
                            />
                          ) : (
                            <ShoppingBag
                              size={42}
                              className="text-gray-300"
                            />
                          )}

                          {updatingId === item.id && (
                            <div className="absolute inset-0 flex items-center justify-center bg-white/70">
                              <LoaderCircle
                                className="animate-spin text-[#1f5c46]"
                                size={28}
                              />
                            </div>
                          )}
                        </div>

                        <div className="flex min-w-0 flex-1 flex-col">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#1f5c46]">
                                ELYORA COLLECTION
                              </p>

                              <h3 className="mt-2 text-lg font-semibold text-[#10261f]">
                                {item.productDetails!.name}
                              </h3>
                            </div>

                            <button
                              type="button"
                              onClick={() => removeItem(item.id)}
                              disabled={updatingId !== null}
                              title="Remove product"
                              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-400 transition hover:bg-red-100 hover:text-red-600 disabled:opacity-40"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>

                          <p className="mt-2 text-sm text-gray-500">
                            {[
                              item.variantDetails?.colour,
                              item.variantDetails?.size,
                            ]
                              .filter(Boolean)
                              .join(" / ") || "Standard variant"}
                          </p>

                          <p className="mt-1 text-xs text-gray-400">
                            SKU: {item.variantDetails?.sku || "N/A"}
                          </p>

                          <div className="mt-auto flex flex-wrap items-end justify-between gap-4 pt-6">
                            <div>
                              <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                                Quantity
                              </p>

                              <div className="flex h-10 items-center rounded-lg border border-[#dfe5d6]">
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateQuantity(
                                      item,
                                      Number(item.quantity) - 1,
                                    )
                                  }
                                  disabled={
                                    updatingId !== null ||
                                    Number(item.quantity) <= 1
                                  }
                                  className="flex h-full w-10 items-center justify-center text-[#10261f] transition hover:bg-[#f4efe4] disabled:opacity-30"
                                >
                                  <Minus size={14} />
                                </button>

                                <span className="w-9 text-center text-sm font-semibold text-[#10261f]">
                                  {item.quantity}
                                </span>

                                <button
                                  type="button"
                                  onClick={() =>
                                    updateQuantity(
                                      item,
                                      Number(item.quantity) + 1,
                                    )
                                  }
                                  disabled={updatingId !== null}
                                  className="flex h-full w-10 items-center justify-center text-[#10261f] transition hover:bg-[#f4efe4] disabled:opacity-30"
                                >
                                  <Plus size={14} />
                                </button>
                              </div>
                            </div>

                            <div className="text-right">
                              <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                                Item total
                              </p>

                              <p className="mt-2 text-xl font-bold text-[#10261f]">
                                ₹
                                {(
                                  Number(item.productDetails!.price || 0) *
                                  Number(item.quantity)
                                ).toFixed(2)}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}

                  <Link
                    to="/products"
                    className="inline-flex items-center gap-2 py-3 text-sm font-semibold text-[#1f5c46] transition hover:text-[#10261f]"
                  >
                    <ArrowLeft size={17} />
                    Continue shopping
                  </Link>
                </div>

                <aside className="lg:sticky lg:top-28">
                  <div className="overflow-hidden rounded-2xl border border-[#dfe5d6] bg-white shadow-sm">
                    <div className="bg-[#10261f] px-7 py-6">
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b8e3d5]">
                        ELYORA
                      </p>

                      <h2 className="mt-2 font-serif text-2xl text-white">
                        Order summary
                      </h2>

                      <p className="mt-2 text-xs text-white/50">
                        A little closer to your next favourite find.
                      </p>
                    </div>

                    <div className="p-7">
                      <div className="flex justify-between text-sm text-gray-500">
                        <span>Items ({totalQuantity})</span>

                        <span className="font-medium text-[#10261f]">
                          ₹{subtotal.toFixed(2)}
                        </span>
                      </div>

                      <div className="mt-5 flex justify-between text-sm text-gray-500">
                        <span>Shipping</span>

                        <span className="font-medium text-[#1f5c46]">
                          At checkout
                        </span>
                      </div>

                      <div className="my-6 border-t border-dashed border-gray-200" />

                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[#10261f]">
                          Estimated total
                        </span>

                        <span className="text-2xl font-bold text-[#10261f]">
                          ₹{subtotal.toFixed(2)}
                        </span>
                      </div>

                      <p className="mt-2 text-right text-[11px] text-gray-400">
                        Shipping and discounts calculated at checkout.
                      </p>

                      <Link
                        to="/checkout"
                        className="mt-7 flex w-full items-center justify-center gap-3 rounded-xl bg-[#10261f] py-4 text-sm font-semibold text-white transition hover:bg-[#1f5c46]"
                      >
                        Proceed to Checkout
                        <ArrowRight size={17} />
                      </Link>

                      <div className="mt-7 space-y-4 border-t border-gray-100 pt-6">
                        <div className="flex items-center gap-3 text-xs text-gray-500">
                          <Truck
                            size={18}
                            className="shrink-0 text-[#1f5c46]"
                          />
                          Shipping details at checkout
                        </div>

                        <div className="flex items-center gap-3 text-xs text-gray-500">
                          <ShieldCheck
                            size={18}
                            className="shrink-0 text-[#1f5c46]"
                          />
                          Secure checkout experience
                        </div>

                        <div className="flex items-center gap-3 text-xs text-gray-500">
                          <PackageCheck
                            size={18}
                            className="shrink-0 text-[#1f5c46]"
                          />
                          Order tracking after purchase
                        </div>
                      </div>
                    </div>
                  </div>

                  <p className="mt-5 text-center text-xs text-gray-400">
                    Thank you for shopping with ELYORA.
                  </p>
                </aside>
              </div>
            </>
          )
        )}
      </main>
    </div>
  );
}

export default Cart;
