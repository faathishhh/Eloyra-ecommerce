import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getProductReviews,
  createReview,
  updateReview,
  deleteReview,
} from "./reviewApi";

import type {
  Id,
  ReviewFormData,
} from "./types";

export const reviewKeys = {
  all: ["product-reviews"] as const,
  detail: (productId: Id) =>
    [...reviewKeys.all, productId] as const,
};

interface SaveReviewInput {
  reviewId?: Id;
  formData: ReviewFormData;
}

export const useProductReviews = (
  productId: Id | undefined,
  enabled = true,
) => {
  return useQuery({
    queryKey: reviewKeys.detail(productId ?? ""),
    queryFn: () => getProductReviews(productId!),
    enabled: !!productId && enabled,
  });
};

export const useSaveReview = (productId: Id) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ reviewId, formData }: SaveReviewInput) => {
      return reviewId
        ? updateReview(reviewId, formData)
        : createReview(productId, formData);
    },

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: reviewKeys.detail(productId),
      });
    },
  });
};

export const useDeleteReview = (productId: Id) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (reviewId: Id) => deleteReview(reviewId),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: reviewKeys.detail(productId),
      });
    },
  });
};