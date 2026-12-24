
import API from "../../api/axios";

import type {
  ApiListResponse,
  Id,
  ProductRating,
  Review,
  ReviewData,
  ReviewFormData,
} from "./types";

const getList = <T,>(data: ApiListResponse<T>): T[] => {
  return Array.isArray(data) ? data : data.results ?? [];
};

// GET PRODUCT REVIEWS
export const getProductReviews = async (
  productId: Id,
): Promise<ReviewData> => {
  const ratingResponse = await API.get<ApiListResponse<ProductRating>>(
    "product-ratings/",
  );

  const ratings = getList(ratingResponse.data);

  const productRating =
    ratings.find(
      (item) => String(item.product) === String(productId),
    ) ?? null;

  let reviews: Review[] = [];

  if (localStorage.getItem("access")) {
    const reviewResponse = await API.get<ApiListResponse<Review>>(
      `reviews/?product=${productId}`,
    );

    reviews = getList(reviewResponse.data);
  }

  return {
    reviews,
    productRating,
  };
};

// CREATE REVIEW
export const createReview = async (
  productId: Id,
  formData: ReviewFormData,
): Promise<Review> => {
  const response = await API.post<Review>("reviews/", {
    product: Number(productId),
    rating: Number(formData.rating),
    comment: formData.comment.trim(),
  });

  return response.data;
};

// UPDATE REVIEW
export const updateReview = async (
  reviewId: Id,
  formData: ReviewFormData,
): Promise<Review> => {
  const response = await API.patch<Review>(
    `reviews/${reviewId}/`,
    {
      rating: Number(formData.rating),
      comment: formData.comment.trim(),
    },
  );

  return response.data;
};

// DELETE REVIEW
export const deleteReview = async (
  reviewId: Id,
): Promise<Id> => {
  await API.delete(`reviews/${reviewId}/`);
  return reviewId;
};
