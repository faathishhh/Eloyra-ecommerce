import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getWishlistProductIds,
  getWishlistPageItems,
  removeWishlistItem,
  toggleWishlistProduct,
} from "./wishlistApi";

import type { WishlistToggleInput, WishlistProductItem } from "./types";

export const wishlistKeys = {
  all: ["products-wishlist"] as const,
  products: () => ["products-wishlist"] as const,
  page: ["wishlist-page"] as const,
};

interface WishlistMutationContext {
  previousWishlist?: number[];
}

interface RemoveWishlistContext {
  previousItems?: WishlistProductItem[];
}

// Fetch product IDs for the Products page.
export const useWishlistProducts = (
  userId: string | number | null,
) => {
  return useQuery({
    queryKey: wishlistKeys.products(),
    queryFn: () => getWishlistProductIds(userId!),
    enabled: !!userId,
  });
};

// Fetch complete wishlist data for the Wishlist page.
export const useWishlistPage = () => {
  return useQuery({
    queryKey: wishlistKeys.page,
    queryFn: getWishlistPageItems,
    staleTime: 1000 * 60 * 2,
  });
};

// Toggle wishlist status.
export const useToggleWishlist = () => {
  const queryClient = useQueryClient();

  return useMutation<
    Awaited<ReturnType<typeof toggleWishlistProduct>>,
    unknown,
    WishlistToggleInput,
    WishlistMutationContext
  >({
    mutationFn: toggleWishlistProduct,

    onMutate: async ({ productId }) => {
      await queryClient.cancelQueries({
        queryKey: wishlistKeys.products(),
      });

      const previousWishlist =
        queryClient.getQueryData<number[]>(wishlistKeys.products());

      const id = Number(productId);

      queryClient.setQueryData<number[]>(
        wishlistKeys.products(),
        (previous = []) =>
          previous.includes(id)
            ? previous.filter((item) => item !== id)
            : [...previous, id],
      );

      return { previousWishlist };
    },

    onError: (_error, _variables, context) => {
      if (context?.previousWishlist !== undefined) {
        queryClient.setQueryData(
          wishlistKeys.products(),
          context.previousWishlist,
        );
      }
    },

    onSettled: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: wishlistKeys.products(),
        }),
        queryClient.invalidateQueries({
          queryKey: wishlistKeys.page,
        }),
        queryClient.invalidateQueries({
          queryKey: ["product-wishlist-status"],
        }),
      ]);
    },
  });
};

// Remove wishlist item with optimistic update.
export const useRemoveWishlistItem = () => {
  const queryClient = useQueryClient();

  return useMutation<
    number | string,
    Error,
    number | string,
    RemoveWishlistContext
  >({
    mutationFn: removeWishlistItem,

    onMutate: async (itemId) => {
      await queryClient.cancelQueries({
        queryKey: wishlistKeys.page,
      });

      const previousItems =
        queryClient.getQueryData<WishlistProductItem[]>(
          wishlistKeys.page,
        );

      queryClient.setQueryData<WishlistProductItem[]>(
        wishlistKeys.page,
        (previous = []) =>
          previous.filter(
            (item) => Number(item.id) !== Number(itemId),
          ),
      );

      return { previousItems };
    },

    onError: (_error, _itemId, context) => {
      if (context?.previousItems) {
        queryClient.setQueryData(
          wishlistKeys.page,
          context.previousItems,
        );
      }
    },

    onSettled: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: wishlistKeys.page,
        }),
        queryClient.invalidateQueries({
          queryKey: wishlistKeys.products(),
        }),
      ]);
    },
  });
};