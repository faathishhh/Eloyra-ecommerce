import PageBanner from "../../components/PageBanner";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Heart,
  ShoppingBag,
  Trash2,
  ArrowRight,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";

import Navbar from "../../components/Navbar";
import API from "../../api/axios";

const getList = (response) =>
  Array.isArray(response.data) ? response.data : response.data?.results || [];

const getLoggedInUserId = () => {
  try {
    const token = localStorage.getItem("access");
    if (!token) return null;

    const payload = token.split(".")[1];
    const decoded = JSON.parse(
      atob(payload.replace(/-/g, "+").replace(/_/g, "/")),
    );

    return Number(decoded.user_id);
  } catch {
    return null;
  }
};

const getImageUrl = (path) => {
  if (!path) return "";
  if (path.startsWith("http")) return path;

  return `${API.defaults.baseURL}${path.replace(/^\/+/, "")}`;
};

function Wishlist() {
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removingId, setRemovingId] = useState(null);
  const [addingId, setAddingId] = useState(null);
  const [message, setMessage] = useState("");

  const fetchWishlist = async () => {
    setLoading(true);
    setError("");

    try {
      const [
        wishlistRes,
        itemsRes,
        productsRes,
        imagesRes,
        variantsRes,
        inventoryRes,
      ] = await Promise.all([
        API.get("wishlists/"),
        API.get("wishlist-items/"),
        API.get("products/"),
        API.get("product-images/"),
        API.get("product-variants/"),
        API.get("inventory/"),
      ]);

      const wishlists = getList(wishlistRes);
      const items = getList(itemsRes);
      const products = getList(productsRes);
      const images = getList(imagesRes);
      const variants = getList(variantsRes);
      const inventory = getList(inventoryRes);

      const userId = getLoggedInUserId();

      const currentWishlist =
        wishlists.find((wishlist) => Number(wishlist.user) === userId) ||
        wishlists[0];

      if (!currentWishlist) {
        setWishlistItems([]);
        return;
      }

      const currentItems = items.filter(
        (item) => Number(item.wishlist) === Number(currentWishlist.id),
      );

      const mappedItems = currentItems
        .map((item) => {
          // Wishlist API stores the product ID directly.
          const productId = Number(item.product);

          const product = products.find((p) => Number(p.id) === productId);

          // Keep variant mapping as a fallback for older wishlist records.
          const variant = variants.find(
            (v) => Number(v.id) === Number(item.variant),
          );

          const resolvedProduct =
            product ||
            products.find((p) => Number(p.id) === Number(variant?.product));

          const image = images.find(
            (img) => Number(img.product) === Number(resolvedProduct?.id),
          );

          const productVariants = variants.filter(
            (v) => Number(v.product) === Number(resolvedProduct?.id),
          );

          const availableVariant = productVariants.find((v) => {
            const stockRecord = inventory.find(
              (stock) => Number(stock.variant) === Number(v.id),
            );

            return stockRecord && Number(stockRecord.stock_quantity) > 0;
          });

          return {
            ...item,
            variantData: variant || availableVariant || null,
            productData: resolvedProduct || null,
            image: image?.image || "",
            availableVariant: availableVariant || null,
          };
        })
        .filter((item) => item.productData);

      setWishlistItems(mappedItems);
    } catch (err) {
      console.error("Wishlist Fetch Error:", err.response?.data || err);

      setError(
        err.response?.data?.detail ||
          "Unable to load your wishlist. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, []);

  const removeItem = async (itemId) => {
    if (removingId !== null || addingId !== null) return;

    setRemovingId(itemId);
    setMessage("");

    try {
      await API.delete(`wishlist-items/${itemId}/`);

      setWishlistItems((previous) =>
        previous.filter((item) => Number(item.id) !== Number(itemId)),
      );

      setMessage("Product removed from your wishlist.");
    } catch (err) {
      console.error("Remove Wishlist Error:", err.response?.data || err);

      setMessage(
        err.response?.data?.detail || "Unable to remove this product.",
      );
    } finally {
      setRemovingId(null);
    }
  };

  const addToCart = async (item) => {
    if (!localStorage.getItem("access")) {
      setMessage("Please log in to add products to your cart.");
      return;
    }

    if (addingId !== null || removingId !== null) return;

    const variant = item.availableVariant;

    if (!variant) {
      setMessage("No in-stock variant is available for this product.");
      return;
    }

    setAddingId(item.id);
    setMessage("");

    try {
      const cartRes = await API.get("carts/");
      const carts = getList(cartRes);
      const userId = getLoggedInUserId();

      let cart =
        carts.find((currentCart) => Number(currentCart.user) === userId) ||
        carts[0];

      if (!cart) {
        const createResponse = await API.post("carts/", {});
        cart = createResponse.data;
      }

      await API.post("cart-items/", {
        cart: cart.id,
        variant: variant.id,
        quantity: 1,
      });

      window.dispatchEvent(new Event("cartUpdated"));

      setMessage(`${item.productData.name} added to your cart!`);
    } catch (err) {
      console.error("Add to Cart Error:", err.response?.data || err);

      setMessage(
        err.response?.data?.detail ||
          "Unable to add this product to your cart.",
      );
    } finally {
      setAddingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8faf8]">
      <Navbar /><PageBanner />

      <section className="bg-[#10261f] px-6 py-14 md:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-center gap-3 text-[#b8e3d5]">
            <Heart size={19} />
            <span className="text-xs font-semibold uppercase tracking-[0.3em]">
              Your favourites
            </span>
          </div>

          <h1 className="mt-5 text-4xl font-medium tracking-tight text-white md:text-6xl">
            Your Wishlist<span className="text-[#b8e3d5]">.</span>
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
            <LoaderCircle className="animate-spin text-[#1f5c46]" size={35} />
          </div>
        ) : error ? (
          <div className="rounded-3xl bg-white px-6 py-20 text-center">
            <Heart size={40} className="mx-auto text-gray-300" />

            <h2 className="mt-5 text-xl font-semibold text-[#10261f]">
              Something went wrong
            </h2>

            <p className="mt-2 text-sm text-gray-500">{error}</p>

            <button
              onClick={fetchWishlist}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#10261f] px-6 py-3 text-sm font-semibold text-white"
            >
              <RefreshCw size={16} />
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
                          src={getImageUrl(item.image)}
                          alt={product.name}
                          className="h-full w-full object-contain p-7 transition duration-500 group-hover:scale-110"
                        />
                      ) : (
                        <ShoppingBag size={45} className="text-gray-300" />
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
                          {[item.variantData.size, item.variantData.colour]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      )}

                      <div className="mt-5 flex gap-2">
                        <button
                          onClick={() => addToCart(item)}
                          disabled={
                            addingId !== null ||
                            removingId !== null ||
                            !item.availableVariant
                          }
                          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#10261f] px-3 py-3 text-sm font-semibold text-white transition hover:bg-[#1f5c46] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {addingId === item.id ? (
                            <LoaderCircle size={16} className="animate-spin" />
                          ) : (
                            <ShoppingBag size={16} />
                          )}
                          Add to Cart
                        </button>

                        <button
                          onClick={() => removeItem(item.id)}
                          disabled={removingId !== null || addingId !== null}
                          aria-label="Remove from wishlist"
                          className="flex h-11 w-11 items-center justify-center rounded-xl border border-red-100 text-red-500 transition hover:bg-red-50 disabled:opacity-50"
                        >
                          {removingId === item.id ? (
                            <LoaderCircle size={17} className="animate-spin" />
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
