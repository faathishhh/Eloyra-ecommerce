
import { useState } from "react";
import PageBanner from "../../components/PageBanner";
import { Link } from "react-router-dom";
import {
  Heart,
  ShoppingBag,
  Trash2,
  ArrowRight,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";
import type { AxiosError } from "axios";

import Navbar from "../../components/Navbar";
import CartDrawer from "../../components/CartDrawer";

import {
  useWishlistPage,
  useRemoveWishlistItem,
} from "../../service/wishlist/useWishlist";

import { getWishlistImageUrl } from "../../service/wishlist/wishlistApi";
import type { WishlistApiError } from "../../service/wishlist/types";

import { useAddToCart } from "../../service/cart/useCart";

function Wishlist() {
  const [message, setMessage] = useState("");

  // Wishlist query
  const {
    data: wishlistItems = [],
    isPending: loading,
    isError,
    error,
    refetch,
    isFetching,
  } = useWishlistPage();

  // Remove wishlist mutation
  const removeMutation = useRemoveWishlistItem();

  // Add to cart mutation
  const addToCartMutation = useAddToCart();

  // Error message helper
  const getApiErrorMessage = (
    error: Error | AxiosError<WishlistApiError>,
  ): string => {
    if ("isAxiosError" in error && error.isAxiosError) {
      const data = error.response?.data;

      if (typeof data?.detail === "string") return data.detail;
      if (typeof data?.message === "string") return data.message;

      if (data && typeof data === "object") {
        const messages = Object.values(data)
          .flatMap((value) =>
            Array.isArray(value) ? value : [value],
          )
          .filter(
            (value): value is string =>
              typeof value === "string",
          );

        if (messages.length) return messages.join(" ");
      }
    }

    return error.message || "Something went wrong. Please try again.";
  };

  // Remove handler
  const removeItem = (itemId: number | string) => {
    if (
      removeMutation.isPending ||
      addToCartMutation.isPending
    ) {
      return;
    }

    setMessage("");

    removeMutation.mutate(itemId, {
      onSuccess: () => {
        setMessage("Product removed from your wishlist.");
      },
      onError: (err) => {
        console.error("Remove Wishlist Error:", err);
        setMessage(
          "Unable to remove this product.",
        );
      },
    });
  };

  // Add to cart handler
  const addToCart = (item: (typeof wishlistItems)[number]) => {
    if (!localStorage.getItem("access")) {
      setMessage("Please log in to add products to your cart.");
      return;
    }

    if (
      addToCartMutation.isPending ||
      removeMutation.isPending
    ) {
      return;
    }

    const variant = item.availableVariant;

    if (!variant) {
      setMessage("No in-stock variant is available for this product.");
      return;
    }

    setMessage("");

    addToCartMutation.mutate(
      {
        productId: item.productData.id,
        productName: item.productData.name,
        variantId: variant.id,
      },
      {
        onSuccess: () => {
          setMessage(
            `${item.productData.name} added to your cart!`,
          );
        },
        onError: (err) => {
          console.error("Add to Cart Error:", err);
          setMessage(getApiErrorMessage(err));
        },
      },
    );
  };

  return (
    <div className="min-h-screen bg-[#f8faf8]">
      <Navbar />
      <CartDrawer />
      <PageBanner />

      <section className="bg-[#10261f] px-6 py-14 md:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-center gap-3 text-[#b8e3d5]">
            <Heart size={19} />

            <span className="text-xs font-semibold uppercase tracking-[0.3em]">
              Your favourites
            </span>
          </div>

          <h1 className="mt-5 text-4xl font-medium tracking-tight text-white md:text-6xl">
            Your Wishlist
            <span className="text-[#b8e3d5]">.</span>
          </h1>

          <p className="mt-5 max-w-xl text-sm leading-7 text-white/65 md:text-base">
            Keep the things you love close. Your favourite finds, all in one
            beautiful place.
          </p>

          <div className="mt-7 text-sm text-white/60">
            {wishlistItems.length} saved{" "}
            {wishlistItems.length === 1 ? "item" : "items"}
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-6 py-12 md:px-12 lg:px-20 md:py-16">
        {message && (
          <div className="mb-6 rounded-xl border border-[#dfe5d6] bg-white px-5 py-4 text-sm text-[#1f5c46]">
            {message}
          </div>
        )}

        {loading ? (
          <div className="flex min-h-[300px] items-center justify-center">
            <LoaderCircle
              className="animate-spin text-[#1f5c46]"
              size={35}
            />
          </div>
        ) : isError ? (
          <div className="rounded-3xl bg-white px-6 py-20 text-center">
            <Heart size={40} className="mx-auto text-gray-300" />

            <h2 className="mt-5 text-xl font-semibold text-[#10261f]">
              Something went wrong
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              {(error as AxiosError<WishlistApiError>)?.response?.data?.detail ||
                error?.message ||
                "Unable to load your wishlist. Please try again."}
            </p>

            <button
              type="button"
              onClick={() => refetch()}
              disabled={isFetching}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#10261f] px-6 py-3 text-sm font-semibold text-white disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={isFetching ? "animate-spin" : ""}
              />
              Try again
            </button>
          </div>
        ) : wishlistItems.length === 0 ? (
          <div className="rounded-3xl border border-[#dfe5d6] bg-white px-6 py-20 text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#f4efe4]">
              <Heart size={34} className="text-[#1f5c46]" />
            </div>

            <h2 className="mt-6 text-2xl font-semibold text-[#10261f]">
              Your wishlist is waiting
            </h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-gray-500">
              You haven't saved any favourites yet. Explore our collection and
              save the products you love.
            </p>

            <Link
              to="/products"
              className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#10261f] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#1f5c46]"
            >
              Explore Products
              <ArrowRight size={17} />
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-8 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#1f5c46]">
                  Saved for later
                </p>

                <h2 className="mt-2 text-2xl font-semibold text-[#10261f]">
                  Your favourite finds
                </h2>
              </div>

              <Link
                to="/products"
                className="hidden items-center gap-2 text-sm font-semibold text-[#1f5c46] transition hover:gap-3 sm:flex"
              >
                Continue shopping
                <ArrowRight size={16} />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {wishlistItems.map((item) => {
                const product = item.productData;

                const isAddingThisItem =
                  addToCartMutation.isPending &&
                  Number(
                    addToCartMutation.variables?.variantId,
                  ) === Number(item.availableVariant?.id);

                const isRemovingThisItem =
                  removeMutation.isPending &&
                  Number(removeMutation.variables) === Number(item.id);

                return (
                  <div
                    key={item.id}
                    className="group overflow-hidden rounded-2xl border border-[#dfe5d6] bg-white transition hover:-translate-y-1 hover:shadow-xl"
                  >
                    <Link
                      to={`/products/${product.id}`}
                      className="relative flex h-64 items-center justify-center overflow-hidden bg-[#f4efe4]"
                    >
                      {item.image ? (
                        <img
                          src={getWishlistImageUrl(item.image)}
                          alt={product.name}
                          loading="lazy"
                          className="h-full w-full object-contain p-7 transition duration-500 group-hover:scale-110"
                        />
                      ) : (
                        <ShoppingBag
                          size={45}
                          className="text-gray-300"
                        />
                      )}

                      <span className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white text-red-500 shadow-sm">
                        <Heart size={17} fill="currentColor" />
                      </span>
                    </Link>

                    <div className="p-5">
                      <h3 className="truncate text-lg font-semibold text-[#10261f]">
                        {product.name}
                      </h3>

                      <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-6 text-gray-500">
                        {product.description ||
                          "Discover this ELYORA favourite."}
                      </p>

                      <p className="mt-4 text-xl font-bold text-[#10261f]">
                        ₹{Number(product.price || 0).toFixed(2)}
                      </p>

                      {item.variantData && (
                        <p className="mt-2 text-xs text-gray-400">
                          {item.variantData.name}
                        </p>
                      )}

                      <div className="mt-5 flex gap-2">
                        <button
                          type="button"
                          onClick={() => addToCart(item)}
                          disabled={
                            addToCartMutation.isPending ||
                            removeMutation.isPending ||
                            !item.availableVariant
                          }
                          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#10261f] px-3 py-3 text-sm font-semibold text-white transition hover:bg-[#1f5c46] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isAddingThisItem ? (
                            <LoaderCircle
                              size={16}
                              className="animate-spin"
                            />
                          ) : (
                            <ShoppingBag size={16} />
                          )}

                          {isAddingThisItem ? "Adding..." : "Add to Cart"}
                        </button>

                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          disabled={
                            removeMutation.isPending ||
                            addToCartMutation.isPending
                          }
                          aria-label="Remove from wishlist"
                          className="flex h-11 w-11 items-center justify-center rounded-xl border border-red-100 text-red-500 transition hover:bg-red-50 disabled:opacity-50"
                        >
                          {isRemovingThisItem ? (
                            <LoaderCircle
                              size={17}
                              className="animate-spin"
                            />
                          ) : (
                            <Trash2 size={17} />
                          )}
                        </button>
                      </div>

                      {!item.availableVariant && (
                        <p className="mt-3 text-xs text-gray-400">
                          No in-stock variant available for cart.
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </main>

      <section className="bg-[#10261f] px-6 py-12 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#b8e3d5]">
          THE ELYORA EXPERIENCE
        </p>

        <h2 className="mt-3 font-serif text-2xl italic text-white md:text-3xl">
          Keep what you love, close.
        </h2>
      </section>
    </div>
  );
}

export default Wishlist;
