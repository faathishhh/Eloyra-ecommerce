import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getCartItems,
  addToCart,
  updateCartItemQuantity,
  removeCartItem,
} from "./cartApi";

import type {
  AddToCartInput,
  UpdateQuantityInput,
} from "./types";

export const cartKeys = {
  all: ["cart"] as const,
  page: ["cart-page"] as const,
  checkout: ["checkout-data"] as const,
  drawer: ["cart-drawer"] as const,
  navbarCount: ["navbar-cart-count"] as const,
};

// Invalidate all cart-related queries after cart changes.
const invalidateCartQueries = async (
  queryClient: ReturnType<typeof useQueryClient>,
) => {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: cartKeys.page }),
    queryClient.invalidateQueries({ queryKey: cartKeys.checkout }),
    queryClient.invalidateQueries({ queryKey: cartKeys.drawer }),
    queryClient.invalidateQueries({ queryKey: cartKeys.navbarCount }),
  ]);

  window.dispatchEvent(new Event("cartUpdated"));
};

// Fetch cart page data.
export const useCartItems = () => {
  return useQuery({
    queryKey: cartKeys.page,
    queryFn: getCartItems,
  });
};

// Add an item to the cart.
export const useAddToCart = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: AddToCartInput) => addToCart(data),

    onSuccess: async () => {
      await invalidateCartQueries(queryClient);

      window.dispatchEvent(
        new CustomEvent("cartUpdated", {
          detail: { open: true },
        }),
      );
    },
  });
};


export const useBuyNow = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: AddToCartInput) => addToCart(data),

    onSuccess: async () => {
      await invalidateCartQueries(queryClient);
    },
  });
};


// Update cart item quantity.
export const useUpdateCartQuantity = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateQuantityInput) =>
      updateCartItemQuantity(data),

    onSuccess: async () => {
      await invalidateCartQueries(queryClient);
    },
  });
};

// Remove a cart item.
export const useRemoveCartItem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (itemId: number) => removeCartItem(itemId),

    onSuccess: async () => {
      await invalidateCartQueries(queryClient);
    },
  });
};