
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";

import {
  ShoppingBag,
  X,
  Plus,
  Minus,
  Trash2,
  ArrowRight,
  LoaderCircle,
  ShieldCheck,
  RefreshCw,
  Headset,
  CheckCircle2,
} from "lucide-react";

import {
  useCartItems,
  useUpdateCartQuantity,
  useRemoveCartItem,
} from "../service/cart/useCart";

interface CartUpdateEvent extends Event {
  detail?: {
    open?: boolean;
  };
}

function CartDrawer() {
  const [isOpen, setIsOpen] = useState(false);

  // Shared cart service
  const {
    data: items = [],
    isPending: loading,
    isFetching,
    isError,
    refetch: fetchCart,
  } = useCartItems();

  const updateQuantityMutation = useUpdateCartQuantity();
  const removeItemMutation = useRemoveCartItem();

  // Listen for cart updates and open the drawer when requested
  useEffect(() => {
    const handleCartUpdate = (event: Event) => {
      const cartEvent = event as CartUpdateEvent;

      if (cartEvent.detail?.open) {
        setIsOpen(true);
      }
    };

    window.addEventListener("cartUpdated", handleCartUpdate);

    return () => {
      window.removeEventListener("cartUpdated", handleCartUpdate);
    };
  }, []);

  // Close drawer with Escape key
  useEffect(() => {
    if (!isOpen) return;

    document.body.style.overflow = "hidden";

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  // Cart item details are already enriched by cartApi.ts
  const getItemDetails = (item: (typeof items)[number]) => {
    return {
      variant: item.variantDetails,
      product: item.productDetails,
      image: item.image,
    };
  };

  // Calculate subtotal
  const subtotal = items.reduce((total, item) => {
    const { product } = getItemDetails(item);

    return (
      total +
      Number(product?.price || 0) * Number(item.quantity || 0)
    );
  }, 0);

  // Calculate total quantity
  const totalQuantity = items.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0,
  );

  const updatingId = updateQuantityMutation.isPending
    ? updateQuantityMutation.variables?.itemId
    : removeItemMutation.isPending
      ? removeItemMutation.variables
      : null;

  // Update quantity through cart service
  const updateQuantity = (
    item: (typeof items)[number],
    change: number,
  ) => {
    const nextQuantity = Number(item.quantity) + change;

    if (nextQuantity < 1 || updatingId !== null) return;

    updateQuantityMutation.mutate(
      {
        itemId: Number(item.id),
        quantity: nextQuantity,
      },
      {
        onError: (error) => {
          console.error("Cart quantity update error:", error);
        },
      },
    );
  };

  // Remove item through cart service
  const removeItem = (item: (typeof items)[number]) => {
    if (updatingId !== null) return;

    removeItemMutation.mutate(Number(item.id), {
      onError: (error) => {
        console.error("Cart remove error:", error);
      },
    });
  };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="cart-drawer"
            data-motion
            className="fixed inset-0 z-[100]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            <button
              type="button"
              aria-label="Close cart"
              onClick={() => setIsOpen(false)}
              className="absolute inset-0 h-full w-full bg-[#10261f]/50 backdrop-blur-[3px]"
            />

            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{
                duration: 0.55,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="absolute right-0 top-0 flex h-full w-full max-w-[480px] flex-col bg-white shadow-2xl"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-[#f4efe4] px-6 py-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#dfe5d6] text-[#10261f]">
                    <ShoppingBag size={21} />
                  </div>

                  <div>
                    <h2 className="text-lg font-semibold text-[#10261f]">
                      Your Cart
                    </h2>

                    <p className="text-xs text-[#82958e]">
                      {totalQuantity}{" "}
                      {totalQuantity === 1 ? "item" : "items"}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="rounded-full p-2 text-[#1f5c46] transition hover:bg-[#f4efe4]"
                >
                  <X size={23} />
                </button>
              </div>

              {/* Success message */}
              <div className="mx-5 mt-4 flex items-center gap-3 rounded-xl bg-[#1f5c46] px-4 py-3.5 text-sm font-semibold text-white shadow-sm">
                <CheckCircle2 size={19} />
                Item added to cart
              </div>

              {/* Cart items */}
              <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
                {loading || (isFetching && items.length === 0) ? (
                  <div className="flex h-40 items-center justify-center">
                    <LoaderCircle
                      className="animate-spin text-[#1f5c46]"
                      size={30}
                    />
                  </div>
                ) : isError ? (
                  <div className="flex min-h-40 flex-col items-center justify-center text-center">
                    <p className="text-sm text-red-600">
                      Unable to load your cart.
                    </p>

                    <button
                      type="button"
                      onClick={() => fetchCart()}
                      className="mt-3 rounded-full bg-[#10261f] px-5 py-2 text-xs font-semibold text-white"
                    >
                      Try again
                    </button>
                  </div>
                ) : items.length === 0 ? (
                  <div className="flex h-full min-h-64 flex-col items-center justify-center text-center">
                    <ShoppingBag
                      size={42}
                      className="text-[#b5c8bf]"
                    />

                    <h3 className="mt-4 font-semibold text-[#10261f]">
                      Your cart is empty
                    </h3>

                    <p className="mt-2 text-sm text-[#82958e]">
                      Discover something you love.
                    </p>

                    <Link
                      to="/products"
                      onClick={() => setIsOpen(false)}
                      className="mt-5 rounded-full bg-[#10261f] px-6 py-3 text-sm font-semibold text-white"
                    >
                      Explore products
                    </Link>
                  </div>
                ) : (
                  items.map((item) => {
                    const { variant, product, image } =
                      getItemDetails(item);

                    if (!product) return null;

                    return (
                      <article
                        key={item.id}
                        className="rounded-2xl border border-[#f4efe4] bg-white p-3.5 transition hover:border-[#dfe5d6]"
                      >
                        <div className="flex gap-4">
                          <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#f5f7f5] p-2">
                            {image ? (
                              <img
                                src={image}
                                alt={product.name}
                                className="h-full w-full object-contain"
                              />
                            ) : (
                              <ShoppingBag className="text-[#a5b9b1]" />
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <Link
                                to={`/products/${product.id}`}
                                onClick={() => setIsOpen(false)}
                                className="line-clamp-2 text-sm font-semibold text-[#10261f] hover:text-[#1f5c46]"
                              >
                                {product.name}
                              </Link>

                              <button
                                type="button"
                                disabled={updatingId === Number(item.id)}
                                onClick={() => removeItem(item)}
                                className="shrink-0 p-1 text-[#9aa9a2] transition hover:text-red-500 disabled:opacity-40"
                                aria-label="Remove item"
                              >
                                <Trash2 size={17} />
                              </button>
                            </div>

                            <p className="mt-2 text-xs capitalize text-[#82958e]">
                              {variant?.colour || "Standard"}
                              {variant?.size ? ` · ${variant.size}` : ""}
                            </p>

                            <div className="mt-3 flex items-center justify-between gap-2">
                              <div className="flex items-center rounded-full border border-[#dfe5d6]">
                                <button
                                  type="button"
                                  disabled={
                                    updatingId === Number(item.id) ||
                                    Number(item.quantity) <= 1
                                  }
                                  onClick={() =>
                                    updateQuantity(item, -1)
                                  }
                                  className="p-2 text-[#1f5c46] disabled:opacity-30"
                                >
                                  <Minus size={13} />
                                </button>

                                <span className="min-w-7 text-center text-xs font-semibold">
                                  {item.quantity}
                                </span>

                                <button
                                  type="button"
                                  disabled={updatingId === Number(item.id)}
                                  onClick={() =>
                                    updateQuantity(item, 1)
                                  }
                                  className="p-2 text-[#1f5c46] disabled:opacity-30"
                                >
                                  <Plus size={13} />
                                </button>
                              </div>

                              <span className="text-sm font-bold text-[#10261f]">
                                ₹
                                {(
                                  Number(product.price || 0) *
                                  Number(item.quantity || 0)
                                ).toLocaleString("en-IN", {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2,
                                })}
                              </span>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })
                )}
              </div>

              {/* Footer */}
              {items.length > 0 && (
                <div className="border-t border-[#f4efe4] bg-white px-5 pb-6 pt-5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-[#82958e]">
                      Subtotal
                    </span>

                    <span className="text-lg font-bold text-[#10261f]">
                      ₹
                      {subtotal.toLocaleString("en-IN", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </span>
                  </div>

                  <p className="mt-2 text-xs leading-5 text-[#82958e]">
                    Final pricing, offers and delivery charges are verified
                    at checkout.
                  </p>

                  <Link
                    to="/checkout"
                    onClick={() => setIsOpen(false)}
                    className="mt-5 flex w-full items-center justify-center gap-3 rounded-full bg-[#10261f] px-5 py-4 text-sm font-semibold text-white shadow-lg transition hover:bg-[#1f5c46]"
                  >
                    Proceed to Checkout
                    <ArrowRight size={19} />
                  </Link>

                  <div className="mt-5 grid grid-cols-3 gap-2 border-t border-[#f4efe4] pt-5">
                    <div className="text-center">
                      <ShieldCheck
                        className="mx-auto text-[#1f5c46]"
                        size={22}
                      />

                      <p className="mt-2 text-[10px] font-semibold text-[#10261f]">
                        Secure Checkout
                      </p>

                      <p className="mt-1 text-[10px] text-[#82958e]">
                        Safe payment
                      </p>
                    </div>

                    <div className="text-center">
                      <RefreshCw
                        className="mx-auto text-[#1f5c46]"
                        size={22}
                      />

                      <p className="mt-2 text-[10px] font-semibold text-[#10261f]">
                        Easy Returns
                      </p>

                      <p className="mt-1 text-[10px] text-[#82958e]">
                        Return policy
                      </p>
                    </div>

                    <div className="text-center">
                      <Headset
                        className="mx-auto text-[#1f5c46]"
                        size={22}
                      />

                      <p className="mt-2 text-[10px] font-semibold text-[#10261f]">
                        Support
                      </p>

                      <p className="mt-1 text-[10px] text-[#82958e]">
                        Customer care
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default CartDrawer;
