import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  Heart,
  ShoppingBag,
  Minus,
  Plus,
  ArrowLeft,
  LoaderCircle,
  Check,
  Truck,
  ShieldCheck,
  RefreshCw,
  ShoppingCart,
  Zap,
  Star,
  MessageSquare,
  Pencil,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { AxiosError, AxiosResponse } from "axios";

import Navbar from "../../components/Navbar";
import CartDrawer from "../../components/CartDrawer";
import API from "../../api/axios";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

// ==========================================
// TYPES
// ==========================================

type Id = number | string;

interface ApiList<T> {
  results?: T[];
}

interface ApiErrorData {
  detail?: string;
  message?: string;
  [key: string]: unknown;
}

interface Product {
  id: Id;
  name: string;
  price: number | string;
  description?: string | null;
}

interface ProductImage {
  id: Id;
  product: Id;
  image?: string | null;
}

interface ProductVariant {
  id: Id;
  product: Id;
  size?: string | null;
  colour?: string | null;
  sku?: string | null;
}

interface InventoryItem {
  id: Id;
  variant: Id;
  stock_quantity: number | string;
}

interface Cart {
  id: Id;
  user: Id;
}

interface Wishlist {
  id: Id;
  user: Id;
}

interface WishlistItem {
  id: Id;
  wishlist: Id;
  product: Id;
}

interface ProductRating {
  product: Id;
  average_rating: number | string;
  total_reviews: number | string;
}

interface Review {
  id: Id;
  user: Id;
  product: Id;
  rating: number | string;
  comment?: string | null;
  created_at?: string | null;
}

interface ProductDetailsData {
  product: Product;
  images: ProductImage[];
  variants: ProductVariant[];
  inventory: InventoryItem[];
}

interface ReviewData {
  reviews: Review[];
  productRating: ProductRating | null;
}

interface ReviewMutationResult {
  data: Review;
  message: string;
}

const reviewSchema = z.object({
  rating: z.number().min(1).max(5),
  comment: z.string().trim(),
});

type ReviewFormData = z.infer<typeof reviewSchema>;

const reviewDefaultValues: ReviewFormData = {
  rating: 5,
  comment: "",
};

// ==========================================
// HELPER FUNCTIONS
// ==========================================

const getList = <T,>(
  response: AxiosResponse<T[] | ApiList<T>>,
): T[] => {
  return Array.isArray(response.data)
    ? response.data
    : response.data.results || [];
};

const getImageUrl = (imagePath?: string | null): string => {
  if (!imagePath) return "";
  if (imagePath.startsWith("http")) return imagePath;

  return `${API.defaults.baseURL}${imagePath.replace(/^\/+/, "")}`;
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
    ) as { user_id?: number | string };

    return decoded.user_id !== undefined
      ? Number(decoded.user_id)
      : null;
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

const getErrorMessage = (
  error: unknown,
  fallback: string,
): string => {
  if (typeof error === "object" && error !== null) {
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

    if (error instanceof Error && error.message) {
      return error.message;
    }
  }

  return fallback;
};

// ==========================================
// PRODUCT DETAILS PAGE
// ==========================================

function ProductDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const currentUserId = getLoggedInUserId();

  const [selectedVariant, setSelectedVariant] =
    useState<ProductVariant | null>(null);
  const [selectedImage, setSelectedImage] = useState<number>(0);
  const [quantity, setQuantity] = useState<number>(1);

  const [wishlistMessage, setWishlistMessage] = useState<string>("");
  const [cartMessage, setCartMessage] = useState<string>("");
  const [cartError, setCartError] = useState<boolean>(false);

  const [editingReview, setEditingReview] = useState<Review | null>(null);
  const [reviewMessage, setReviewMessage] = useState<string>("");
  const [reviewError, setReviewError] = useState<boolean>(false);

  // ==========================================
  // REVIEW FORM
  // ==========================================

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    setError,
    formState: { errors: reviewErrors },
  } = useForm<ReviewFormData>({
    resolver: zodResolver(reviewSchema),
    defaultValues: reviewDefaultValues,
  });

  const reviewRating = watch("rating");

  // ==========================================
  // PRODUCT DETAILS QUERY
  // ==========================================

  const {
    data: productData,
    isPending: loading,
    error: productQueryError,
  } = useQuery<ProductDetailsData>({
    queryKey: ["product-details", id],
    enabled: !!id,

    queryFn: async () => {
      if (!id) throw new Error("Product ID is missing.");

      const [
        productResponse,
        imagesResponse,
        variantsResponse,
        inventoryResponse,
      ] = await Promise.all([
        API.get<Product>(`products/${id}/`),
        API.get<ProductImage[] | ApiList<ProductImage>>("product-images/"),
        API.get<ProductVariant[] | ApiList<ProductVariant>>(
          "product-variants/",
        ),
        API.get<InventoryItem[] | ApiList<InventoryItem>>("inventory/"),
      ]);

      return {
        product: productResponse.data,

        images: getList(imagesResponse).filter(
          (image) => Number(image.product) === Number(id),
        ),

        variants: getList(variantsResponse).filter(
          (variant) => Number(variant.product) === Number(id),
        ),

        inventory: getList(inventoryResponse),
      };
    },
  });

  const product = productData?.product || null;
  const images = productData?.images || [];
  const variants = productData?.variants || [];
  const inventory = productData?.inventory || [];

  const pageError = productQueryError
    ? "Unable to load product details."
    : "";

  useEffect(() => {
    setSelectedImage(0);
    setSelectedVariant(productData?.variants?.[0] || null);
    setQuantity(1);
  }, [id, productData]);

  // ==========================================
  // WISHLIST STATUS QUERY
  // ==========================================

  const { data: isWishlisted = false } = useQuery<boolean>({
    queryKey: ["product-wishlist-status", id, currentUserId],
    enabled: !!product && !!id,

    queryFn: async () => {
      if (!localStorage.getItem("access")) return false;

      const [wishlistResponse, itemsResponse] = await Promise.all([
        API.get<Wishlist[] | ApiList<Wishlist>>("wishlists/"),
        API.get<WishlistItem[] | ApiList<WishlistItem>>("wishlist-items/"),
      ]);

      const wishlists = getList(wishlistResponse);
      const items = getList(itemsResponse);

      const wishlist =
        wishlists.find((item) => Number(item.user) === currentUserId) ||
        (wishlists.length === 1 ? wishlists[0] : null);

      if (!wishlist) return false;

      return items.some(
        (item) =>
          Number(item.wishlist) === Number(wishlist.id) &&
          Number(item.product) === Number(id),
      );
    },
  });

  // ==========================================
  // REVIEWS QUERY
  // ==========================================

  const { data: reviewData, isPending: reviewsLoading } =
    useQuery<ReviewData>({
      queryKey: ["product-reviews", id],
      enabled: !!product && !!id,

      queryFn: async () => {
        const ratingResponse = await API.get<
          ProductRating[] | ApiList<ProductRating>
        >("product-ratings/");

        const ratings = getList(ratingResponse);

        const currentRating =
          ratings.find((item) => Number(item.product) === Number(id)) || null;

        let productReviews: Review[] = [];

        if (localStorage.getItem("access")) {
          const reviewResponse = await API.get<
            Review[] | ApiList<Review>
          >(`reviews/?product=${id}`);

          productReviews = getList(reviewResponse);
        }

        return {
          reviews: productReviews,
          productRating: currentRating,
        };
      },
    });

  const reviews = reviewData?.reviews || [];
  const productRating = reviewData?.productRating || null;

  // ==========================================
  // STOCK
  // ==========================================

  const getSelectedStock = (): number | null => {
    if (!selectedVariant) return null;

    const records = inventory.filter(
      (item) => Number(item.variant) === Number(selectedVariant.id),
    );

    if (!records.length) return null;

    return records.reduce(
      (total, item) => total + Number(item.stock_quantity || 0),
      0,
    );
  };

  const stock = getSelectedStock();
  const inStock = stock !== null && stock > 0;

  const handleVariantChange = (variant: ProductVariant) => {
    setSelectedVariant(variant);
    setQuantity(1);
    setCartMessage("");
    setCartError(false);
  };

  // ==========================================
  // ADD PRODUCT TO CART
  // ==========================================

  const addSelectedProductToCart = async (): Promise<unknown> => {
    if (!localStorage.getItem("access")) {
      navigate("/login");
      throw new Error("Please log in to continue.");
    }

    if (!selectedVariant) {
      throw new Error("Please select a product variant.");
    }

    if (stock === null || stock <= 0) {
      throw new Error("This selected variant is currently unavailable.");
    }

    if (quantity > stock) {
      throw new Error(`Only ${stock} items are available.`);
    }

    const cartResponse = await API.get<Cart[] | ApiList<Cart>>("carts/");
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

    const response = await API.post("cart-items/", {
      cart: cart.id,
      variant: selectedVariant.id,
      quantity: Number(quantity),
    });

    return response.data;
  };

  const handleCartSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ["cart-page"] });
    queryClient.invalidateQueries({ queryKey: ["checkout-data"] });

    window.dispatchEvent(
      new CustomEvent("cartUpdated", {
        detail: { open: true },
      }),
    );

    setCartError(false);
    setCartMessage("Product added to your cart successfully!");
  };

  const handleCartError = (error: Error) => {
    console.error("Add to cart error:", error);

    const message = getErrorMessage(
      error,
      "Unable to add product to cart.",
    );

    setCartError(true);
    setCartMessage(message);
  };

  const addToCartMutation = useMutation({
    mutationFn: addSelectedProductToCart,
    onSuccess: handleCartSuccess,
    onError: handleCartError,
  });

  // ==========================================
  // BUY NOW MUTATION
  // ==========================================

  const buyNowMutation = useMutation({
    mutationFn: addSelectedProductToCart,

    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["cart-page"] });
      await queryClient.invalidateQueries({ queryKey: ["checkout-data"] });

      window.dispatchEvent(new Event("cartUpdated"));

      navigate("/checkout");
    },

    onError: handleCartError,
  });

  const handleAddToCart = () => {
    if (!localStorage.getItem("access")) {
      navigate("/login");
      return;
    }

    setCartMessage("");
    setCartError(false);

    addToCartMutation.mutate();
  };

  const handleBuyNow = () => {
    if (!localStorage.getItem("access")) {
      navigate("/login");
      return;
    }

    setCartMessage("");
    setCartError(false);

    buyNowMutation.mutate();
  };

  // ==========================================
  // WISHLIST MUTATION
  // ==========================================

  const wishlistMutation = useMutation<string, Error>({
    mutationFn: async () => {
      if (!localStorage.getItem("access")) {
        throw new Error("Please log in to update your wishlist.");
      }

      const [wishlistResponse, itemsResponse] = await Promise.all([
        API.get<Wishlist[] | ApiList<Wishlist>>("wishlists/"),
        API.get<WishlistItem[] | ApiList<WishlistItem>>("wishlist-items/"),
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
          Number(item.product) === Number(id),
      );

      if (existingItems.length > 0) {
        await Promise.all(
          existingItems.map((item) =>
            API.delete(`wishlist-items/${item.id}/`),
          ),
        );

        return "Removed from your wishlist.";
      }

      await API.post("wishlist-items/", {
        wishlist: wishlist.id,
        product: Number(id),
      });

      return "Added to your wishlist!";
    },

    onSuccess: async (message) => {
      await queryClient.invalidateQueries({
        queryKey: ["product-wishlist-status", id],
      });

      await queryClient.invalidateQueries({
        queryKey: ["wishlist"],
      });

      setWishlistMessage(message);
      toast.success(message);
    },

    onError: (error) => {
      console.error("Wishlist error:", error);

      const message = getErrorMessage(
        error,
        "Unable to update wishlist. Please try again.",
      );

      setWishlistMessage(message);
      toast.error(message);
    },
  });

  const handleWishlist = () => {
    if (!localStorage.getItem("access")) {
      navigate("/login");
      return;
    }

    setWishlistMessage("");
    wishlistMutation.mutate();
  };

  // ==========================================
  // REVIEW MUTATIONS
  // ==========================================

  const refreshReviews = async () => {
    await queryClient.invalidateQueries({
      queryKey: ["product-reviews", id],
    });
  };

  const reviewMutation = useMutation<
    ReviewMutationResult,
    Error,
    ReviewFormData
  >({
    mutationFn: async (formData) => {
      const payload = {
        product: Number(id),
        rating: Number(formData.rating),
        comment: formData.comment.trim(),
      };

      if (editingReview) {
        const response = await API.patch<Review>(
          `reviews/${editingReview.id}/`,
          payload,
        );

        return {
          data: response.data,
          message: "Your review was updated successfully.",
        };
      }

      const response = await API.post<Review>("reviews/", payload);

      return {
        data: response.data,
        message: "Your review was submitted successfully.",
      };
    },

    onSuccess: async (result) => {
      setEditingReview(null);
      reset(reviewDefaultValues);

      setReviewMessage(result.message);
      setReviewError(false);

      await refreshReviews();
      toast.success(result.message);
    },

    onError: (error) => {
      console.error("Review submission error:", error);

      const axiosError = error as AxiosError<ApiErrorData>;
      const data = axiosError.response?.data;

      if (data && typeof data === "object" && !data.detail) {
        (["rating", "comment"] as const).forEach((field) => {
          const messages = data[field];

          if (messages !== undefined) {
            setError(field, {
              type: "server",
              message: Array.isArray(messages)
                ? String(messages[0])
                : String(messages),
            });
          }
        });
      }

      const message = getErrorMessage(
        error,
        "Unable to submit your review.",
      );

      setReviewError(true);
      setReviewMessage(message);
      toast.error(message);
    },
  });

  const handleReviewSubmit = (formData: ReviewFormData) => {
    if (!localStorage.getItem("access")) {
      navigate("/login");
      return;
    }

    setReviewError(false);
    setReviewMessage("");

    reviewMutation.mutate(formData);
  };

  // ==========================================
  // EDIT REVIEW
  // ==========================================

  const handleEditReview = (review: Review) => {
    setEditingReview(review);

    reset({
      rating: Number(review.rating),
      comment: review.comment || "",
    });

    setReviewMessage("");

    document
      .getElementById("review-form")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  // ==========================================
  // DELETE REVIEW MUTATION
  // ==========================================

  const deleteReviewMutation = useMutation<
    Id,
    Error,
    Id
  >({
    mutationFn: async (reviewId) => {
      await API.delete(`reviews/${reviewId}/`);
      return reviewId;
    },

    onSuccess: async () => {
      await refreshReviews();

      setEditingReview(null);
      reset(reviewDefaultValues);

      setReviewMessage("Your review was deleted successfully.");
      setReviewError(false);

      toast.success("Your review was deleted successfully.");
    },

    onError: (error) => {
      console.error("Delete review error:", error);

      const message = getErrorMessage(
        error,
        "Unable to delete your review.",
      );

      setReviewMessage(message);
      setReviewError(true);
      toast.error(message);
    },
  });

  const handleDeleteReview = (reviewId: Id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete your review?",
    );

    if (!confirmed) return;

    deleteReviewMutation.mutate(reviewId);
  };

  const averageRating = Number(productRating?.average_rating || 0);
  const totalReviews = Number(productRating?.total_reviews || 0);

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <>
        <Navbar />

        <div className="flex min-h-[70vh] items-center justify-center bg-[#f4efe4]">
          <LoaderCircle size={35} className="animate-spin text-[#1f5c46]" />
        </div>
      </>
    );
  }

  // ==========================================
  // ERROR
  // ==========================================

  if (pageError || !product) {
    return (
      <>
        <Navbar />

        <div className="flex min-h-[70vh] flex-col items-center justify-center bg-[#f4efe4] px-5 text-center">
          <h2 className="text-2xl font-semibold text-[#10261f]">
            Product unavailable
          </h2>

          <p className="mt-3 text-sm text-[#78918b]">
            {pageError || "This product could not be found."}
          </p>

          <Link
            to="/products"
            className="mt-6 rounded-full bg-[#10261f] px-6 py-3 text-sm font-semibold text-white"
          >
            Back to products
          </Link>
        </div>
      </>
    );
  }

  const currentImage = images[selectedImage]?.image;

  return (
    <>
      <Navbar />
      <CartDrawer />

      <main className="min-h-screen bg-[#f4efe4] px-5 py-7 text-[#10261f] sm:px-8 lg:py-10">
        <div className="mx-auto max-w-7xl">
          {/* BREADCRUMB */}

          <div className="mb-7 flex flex-wrap items-center gap-2 text-xs text-[#82958e]">
            <Link to="/" className="hover:text-[#1f5c46]">
              Home
            </Link>

            <span>/</span>

            <Link to="/products" className="hover:text-[#1f5c46]">
              Shop
            </Link>

            <span>/</span>

            <span className="font-medium text-[#10261f]">{product.name}</span>
          </div>

          <Link
            to="/products"
            className="mb-6 inline-flex items-center gap-2 text-sm text-[#78918b] transition hover:text-[#1f5c46]"
          >
            <ArrowLeft size={17} />
            Back to collection
          </Link>

          {/* PRODUCT DETAILS */}

          <div className="grid gap-9 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
            {/* PRODUCT GALLERY */}

            <section className="w-full min-w-0">
              <div className="relative aspect-[4/5] w-full max-h-[760px] overflow-hidden rounded-[28px] border border-[#f4efe4] bg-[#f4efe4]">
                {currentImage ? (
                  <img
                    src={getImageUrl(currentImage)}
                    alt={product.name}
                    className="absolute inset-0 h-full w-full object-cover object-center"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <ShoppingBag size={65} className="text-[#a5b9b1]" />
                  </div>
                )}

                <div className="absolute left-5 top-5 rounded-full bg-[#1f5c46] px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-white">
                  ELYORA EXCLUSIVE
                </div>

                <button
                  type="button"
                  onClick={handleWishlist}
                  disabled={wishlistMutation.isPending}
                  aria-label="Toggle wishlist"
                  className="absolute right-5 top-5 flex h-12 w-12 items-center justify-center rounded-full border border-[#f4efe4] bg-white text-[#1f5c46] shadow-sm transition hover:scale-105 hover:text-red-500 disabled:opacity-50"
                >
                  {wishlistMutation.isPending ? (
                    <LoaderCircle size={20} className="animate-spin" />
                  ) : (
                    <Heart
                      size={21}
                      className={
                        isWishlisted ? "fill-red-500 text-red-500" : ""
                      }
                    />
                  )}
                </button>
              </div>

              {/* IMAGE THUMBNAILS */}

              {images.length > 1 && (
                <div className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-5">
                  {images.map((image, index) => (
                    <button
                      type="button"
                      key={image.id}
                      onClick={() => setSelectedImage(index)}
                      className={`relative aspect-[4/5] w-full overflow-hidden rounded-2xl border bg-[#f4efe4] transition ${
                        selectedImage === index
                          ? "border-2 border-[#1f5c46]"
                          : "border-[#dfe5d6] hover:border-[#a5c9bb]"
                      }`}
                    >
                      <img
                        src={getImageUrl(image.image)}
                        alt={`${product.name} ${index + 1}`}
                        className="absolute inset-0 h-full w-full object-cover object-center"
                      />
                    </button>
                  ))}
                </div>
              )}
            </section>

            {/* PRODUCT INFORMATION */}

            <section className="flex flex-col py-2 lg:py-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#1f5c46]">
                The ELYORA Collection
              </p>

              <h1 className="mt-4 text-3xl font-semibold leading-tight tracking-tight text-[#10261f] sm:text-4xl">
                {product.name}
              </h1>

              {/* RATING PREVIEW */}

              <button
                type="button"
                onClick={() =>
                  document
                    .getElementById("customer-reviews")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
                className="mt-4 flex w-fit items-center gap-2 text-sm"
              >
                <div className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={15}
                      className={
                        star <= Math.round(averageRating)
                          ? "fill-amber-400 text-amber-400"
                          : "text-gray-300"
                      }
                    />
                  ))}
                </div>

                <span className="font-semibold text-[#10261f]">
                  {averageRating.toFixed(1)}
                </span>

                <span className="text-xs text-[#82958e]">
                  ({totalReviews} reviews)
                </span>
              </button>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <span
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                    inStock
                      ? "bg-[#f4efe4] text-[#1f5c46]"
                      : "bg-red-50 text-red-600"
                  }`}
                >
                  {inStock ? "In Stock" : "Unavailable"}
                </span>

                {selectedVariant?.sku && (
                  <span className="text-xs text-[#82958e]">
                    SKU: {selectedVariant.sku}
                  </span>
                )}
              </div>

              <div className="mt-6 flex items-end gap-3">
                <p className="text-3xl font-bold tracking-tight text-[#10261f]">
                  ₹
                  {Number(product.price || 0).toLocaleString("en-IN", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </p>
              </div>

              <div className="my-7 h-px bg-[#dfe5d6]" />

              <h2 className="text-sm font-bold uppercase tracking-wider text-[#10261f]">
                Product Description
              </h2>

              <p className="mt-3 text-sm leading-7 text-[#71877f]">
                {product.description ||
                  "Discover the quality and thoughtful details of this ELYORA selection."}
              </p>

              {/* VARIANTS */}

              <div className="mt-8">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#10261f]">
                    Select variant
                  </h3>

                  {selectedVariant && (
                    <span className="text-xs text-[#82958e]">
                      {selectedVariant.sku}
                    </span>
                  )}
                </div>

                {variants.length > 0 ? (
                  <div className="flex flex-wrap gap-3">
                    {variants.map((variant) => {
                      const isSelected =
                        Number(selectedVariant?.id) === Number(variant.id);

                      const variantStock = inventory
                        .filter(
                          (item) => Number(item.variant) === Number(variant.id),
                        )
                        .reduce(
                          (total, item) =>
                            total + Number(item.stock_quantity || 0),
                          0,
                        );

                      const hasStock = variantStock > 0;

                      return (
                        <button
                          type="button"
                          key={variant.id}
                          disabled={!hasStock}
                          onClick={() => handleVariantChange(variant)}
                          className={`min-w-28 rounded-xl border px-4 py-3 text-left transition disabled:cursor-not-allowed disabled:opacity-40 ${
                            isSelected
                              ? "border-[#1f5c46] bg-[#f4efe4] ring-1 ring-[#1f5c46]"
                              : "border-[#dfe5d6] bg-white hover:border-[#1f5c46]"
                          }`}
                        >
                          <span className="block text-xs font-bold text-[#10261f]">
                            {variant.size || "Standard"}
                          </span>

                          <span className="mt-1 block text-xs capitalize text-[#82958e]">
                            {variant.colour || "Default"}
                          </span>

                          <span
                            className={`mt-2 block text-[10px] ${
                              hasStock ? "text-[#1f5c46]" : "text-red-500"
                            }`}
                          >
                            {hasStock
                              ? `${variantStock} available`
                              : "Unavailable"}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="rounded-xl bg-[#f4efe4] p-4 text-sm text-[#78918b]">
                    No variants are available for this product.
                  </p>
                )}
              </div>

              {/* STOCK */}

              <div className="mt-6">
                {stock === null ? (
                  <p className="text-xs text-[#82958e]">
                    Stock availability is not provided.
                  </p>
                ) : inStock ? (
                  <p className="flex items-center gap-2 text-xs font-semibold text-[#1f5c46]">
                    <Check size={16} />
                    {stock} items available
                  </p>
                ) : (
                  <p className="text-xs font-semibold text-red-500">
                    Currently out of stock
                  </p>
                )}
              </div>

              {/* QUANTITY */}

              <div className="mt-7">
                <h3 className="mb-3 text-sm font-bold">Quantity</h3>

                <div className="inline-flex items-center rounded-full border border-[#dfe5d6] bg-white">
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((previous) => Math.max(1, previous - 1))
                    }
                    disabled={quantity <= 1}
                    className="p-3.5 text-[#1f5c46] disabled:opacity-30"
                  >
                    <Minus size={16} />
                  </button>

                  <span className="min-w-10 text-center text-sm font-bold">
                    {quantity}
                  </span>

                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((previous) =>
                        Math.min(stock || 1, previous + 1),
                      )
                    }
                    disabled={!inStock || quantity >= (stock ?? 0)}
                    className="p-3.5 text-[#1f5c46] disabled:opacity-30"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>

              {/* CART MESSAGES */}

              {cartMessage && (
                <div
                  className={`mt-5 rounded-xl border px-4 py-3 text-sm ${
                    cartError
                      ? "border-red-200 bg-red-50 text-red-600"
                      : "border-[#dfe5d6] bg-[#f4efe4] text-[#1f5c46]"
                  }`}
                >
                  {cartMessage}
                </div>
              )}

              {wishlistMessage && (
                <div className="mt-3 rounded-xl bg-[#f4efe4] px-4 py-3 text-sm text-[#1f5c46]">
                  {wishlistMessage}
                </div>
              )}

              {/* PURCHASE BUTTONS */}

              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={
                    !inStock ||
                    addToCartMutation.isPending ||
                    buyNowMutation.isPending
                  }
                  className="flex min-h-[56px] items-center justify-center gap-3 rounded-full bg-[#10261f] px-5 text-sm font-semibold text-white shadow-md transition hover:bg-[#1f5c46] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {addToCartMutation.isPending ? (
                    <LoaderCircle size={19} className="animate-spin" />
                  ) : (
                    <ShoppingCart size={19} />
                  )}

                  {addToCartMutation.isPending ? "Adding..." : "Add to Cart"}
                </button>

                <button
                  type="button"
                  onClick={handleBuyNow}
                  disabled={
                    !inStock ||
                    addToCartMutation.isPending ||
                    buyNowMutation.isPending
                  }
                  className="flex min-h-[56px] items-center justify-center gap-3 rounded-full border-2 border-[#1f5c46] bg-white px-5 text-sm font-bold text-[#1f5c46] transition hover:bg-[#1f5c46] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {buyNowMutation.isPending ? (
                    <LoaderCircle size={19} className="animate-spin" />
                  ) : (
                    <Zap size={19} />
                  )}

                  {buyNowMutation.isPending ? "Processing..." : "Buy Now"}
                </button>
              </div>

              {/* WISHLIST */}

              <button
                type="button"
                onClick={handleWishlist}
                disabled={wishlistMutation.isPending}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-full border border-[#dfe5d6] bg-white py-3.5 text-sm font-semibold text-[#1f5c46] transition hover:border-[#1f5c46] disabled:opacity-50"
              >
                {wishlistMutation.isPending ? (
                  <LoaderCircle size={18} className="animate-spin" />
                ) : (
                  <Heart
                    size={18}
                    className={isWishlisted ? "fill-red-500 text-red-500" : ""}
                  />
                )}

                {isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
              </button>

              {/* SERVICE BENEFITS */}

              <div className="mt-8 grid grid-cols-3 gap-3 border-t border-[#dfe5d6] pt-6">
                <div className="text-center">
                  <Truck size={22} className="mx-auto text-[#1f5c46]" />
                  <p className="mt-2 text-[10px] font-bold text-[#10261f]">
                    Delivery
                  </p>
                  <p className="mt-1 text-[10px] text-[#82958e]">At checkout</p>
                </div>

                <div className="text-center">
                  <ShieldCheck size={22} className="mx-auto text-[#1f5c46]" />
                  <p className="mt-2 text-[10px] font-bold text-[#10261f]">
                    Secure Order
                  </p>
                  <p className="mt-1 text-[10px] text-[#82958e]">
                    Safe checkout
                  </p>
                </div>

                <div className="text-center">
                  <RefreshCw size={22} className="mx-auto text-[#1f5c46]" />
                  <p className="mt-2 text-[10px] font-bold text-[#10261f]">
                    Easy Support
                  </p>
                  <p className="mt-1 text-[10px] text-[#82958e]">
                    Customer care
                  </p>
                </div>
              </div>
            </section>
          </div>

          {/* CUSTOMER REVIEWS */}

          <section
            id="customer-reviews"
            className="mt-20 border-t border-[#dfe5d6] pb-10 pt-16"
          >
            <div className="mb-10">
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#1f5c46]">
                Customer experiences
              </p>

              <h2 className="mt-3 text-3xl font-semibold text-[#10261f] sm:text-4xl">
                Reviews & Ratings
              </h2>

              <p className="mt-3 text-sm text-[#82958e]">
                Discover what customers think about this product.
              </p>
            </div>

            {/* RATING SUMMARY */}

            <div className="grid gap-6 rounded-3xl border border-[#dfe5d6] bg-white p-7 sm:grid-cols-[220px_1fr] sm:items-center">
              <div className="text-center sm:border-r sm:border-[#dfe5d6] sm:pr-6">
                <p className="text-5xl font-bold text-[#10261f]">
                  {averageRating.toFixed(1)}
                </p>

                <div className="mt-3 flex justify-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={19}
                      className={
                        star <= Math.round(averageRating)
                          ? "fill-amber-400 text-amber-400"
                          : "text-gray-200"
                      }
                    />
                  ))}
                </div>

                <p className="mt-3 text-xs text-[#82958e]">
                  {totalReviews} customer reviews
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-[#10261f]">
                  Customer feedback
                </h3>

                <p className="mt-2 text-sm leading-7 text-[#82958e]">
                  {totalReviews > 0
                    ? `This product has received ${totalReviews} review${totalReviews === 1 ? "" : "s"}.`
                    : "Be the first customer to share your experience with this product."}
                </p>
              </div>
            </div>

            {/* WRITE REVIEW */}

            <div
              id="review-form"
              className="mt-8 rounded-3xl border border-[#dfe5d6] bg-white p-6 sm:p-8"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f4efe4] text-[#1f5c46]">
                  <MessageSquare size={21} />
                </div>

                <div>
                  <h3 className="font-semibold text-[#10261f]">
                    {editingReview ? "Edit your review" : "Write a review"}
                  </h3>

                  <p className="mt-1 text-xs text-[#82958e]">
                    Share your experience with other customers.
                  </p>
                </div>
              </div>

              {!localStorage.getItem("access") ? (
                <div className="mt-6 rounded-2xl bg-[#f4efe4] p-5">
                  <p className="text-sm text-[#1f5c46]">
                    Please log in to view customer reviews and write your own
                    review.
                  </p>

                  <Link
                    to="/login"
                    className="mt-4 inline-flex rounded-full bg-[#10261f] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1f5c46]"
                  >
                    Login to continue
                  </Link>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit(handleReviewSubmit)}
                  className="mt-7"
                >
                  <label className="text-sm font-semibold text-[#10261f]">
                    Your rating
                  </label>

                  <div className="mt-3 flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() =>
                          setValue("rating", star, {
                            shouldValidate: true,
                            shouldDirty: true,
                          })
                        }
                        className="transition hover:scale-110"
                        aria-label={`Rate ${star} out of 5`}
                      >
                        <Star
                          size={29}
                          className={
                            star <= reviewRating
                              ? "fill-amber-400 text-amber-400"
                              : "text-gray-300"
                          }
                        />
                      </button>
                    ))}
                  </div>

                  {reviewErrors.rating && (
                    <p className="mt-2 text-xs text-red-600">
                      {reviewErrors.rating.message}
                    </p>
                  )}

                  <p className="mt-2 text-xs text-[#82958e]">
                    {reviewRating} out of 5 stars
                  </p>

                  <label
                    htmlFor="reviewComment"
                    className="mt-6 block text-sm font-semibold text-[#10261f]"
                  >
                    Your experience (optional)
                  </label>

                  <Textarea
                    id="reviewComment"
                    rows={4}
                    {...register("comment")}
                    placeholder="Tell us what you liked about this product..."
                    className="mt-3 min-h-28 w-full resize-none rounded-2xl border border-[#dfe5d6] bg-[#fbfcfb] p-4 text-sm text-[#10261f] outline-none transition placeholder:text-gray-400 focus-visible:border-[#1f5c46] focus-visible:ring-[#1f5c46]/10"
                  />

                  {reviewErrors.comment && (
                    <p className="mt-2 text-xs text-red-600">
                      {reviewErrors.comment.message}
                    </p>
                  )}

                  {reviewMessage && (
                    <div
                      className={`mt-4 rounded-xl px-4 py-3 text-sm ${
                        reviewError
                          ? "bg-red-50 text-red-600"
                          : "bg-[#f4efe4] text-[#1f5c46]"
                      }`}
                    >
                      {reviewMessage}
                    </div>
                  )}

                  <div className="mt-5 flex flex-wrap gap-3">
                    <Button
                      type="submit"
                      disabled={reviewMutation.isPending}
                      className="flex items-center gap-2 rounded-full bg-[#10261f] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#1f5c46] disabled:opacity-50"
                    >
                      {reviewMutation.isPending && (
                        <LoaderCircle size={17} className="animate-spin" />
                      )}

                      {reviewMutation.isPending
                        ? "Saving..."
                        : editingReview
                          ? "Update review"
                          : "Submit review"}
                    </Button>

                    {editingReview && (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setEditingReview(null);
                          reset(reviewDefaultValues);
                          setReviewMessage("");
                          setReviewError(false);
                        }}
                        className="rounded-full border border-[#dfe5d6] px-6 py-3 text-sm font-semibold text-[#1f5c46] hover:bg-[#f4efe4]"
                      >
                        Cancel
                      </Button>
                    )}
                  </div>
                </form>
              )}
            </div>

            {/* CUSTOMER REVIEW LIST */}

            <div className="mt-12">
              <div className="mb-6 flex items-center justify-between">
                <h3 className="text-xl font-semibold text-[#10261f]">
                  Customer reviews
                </h3>

                <span className="text-xs text-[#82958e]">
                  {reviews.length} reviews loaded
                </span>
              </div>

              {reviewsLoading ? (
                <div className="flex justify-center py-12">
                  <LoaderCircle
                    size={30}
                    className="animate-spin text-[#1f5c46]"
                  />
                </div>
              ) : !localStorage.getItem("access") ? (
                <div className="rounded-2xl bg-white p-8 text-center">
                  <p className="text-sm text-[#82958e]">
                    Log in to view individual customer reviews.
                  </p>
                </div>
              ) : reviews.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#dfe5d6] bg-white p-10 text-center">
                  <MessageSquare size={35} className="mx-auto text-[#a5b9b1]" />

                  <h4 className="mt-4 font-semibold text-[#10261f]">
                    No reviews yet
                  </h4>

                  <p className="mt-2 text-sm text-[#82958e]">
                    Be the first to share your experience.
                  </p>
                </div>
              ) : (
                <div className="grid gap-5">
                  {reviews.map((review) => {
                    const isOwner =
                      Number(review.user) === Number(currentUserId);

                    return (
                      <article
                        key={review.id}
                        className="rounded-2xl border border-[#dfe5d6] bg-white p-6 transition hover:shadow-md"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div>
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f4efe4] font-bold text-[#1f5c46]">
                                C
                              </div>

                              <div>
                                <h4 className="text-sm font-semibold text-[#10261f]">
                                  {isOwner ? "Your review" : "Customer"}
                                </h4>

                                <p className="mt-1 text-xs text-[#82958e]">
                                  {review.created_at
                                    ? new Date(
                                        review.created_at,
                                      ).toLocaleDateString("en-IN", {
                                        day: "numeric",
                                        month: "short",
                                        year: "numeric",
                                      })
                                    : ""}
                                </p>
                              </div>
                            </div>

                            <div className="mt-4 flex gap-1">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                  key={star}
                                  size={16}
                                  className={
                                    star <= Number(review.rating)
                                      ? "fill-amber-400 text-amber-400"
                                      : "text-gray-200"
                                  }
                                />
                              ))}
                            </div>
                          </div>

                          {isOwner && (
                            <div className="flex gap-2">
                              <Button
                                type="button"
                                variant="outline"
                                onClick={() => handleEditReview(review)}
                                className="flex items-center gap-1 rounded-lg bg-[#f4efe4] px-3 py-2 text-xs font-semibold text-[#1f5c46] hover:bg-[#dfe5d6]"
                              >
                                <Pencil size={14} />
                                Edit
                              </Button>

                              <Button
                                type="button"
                                variant="outline"
                                disabled={deleteReviewMutation.isPending}
                                onClick={() => handleDeleteReview(review.id)}
                                className="flex items-center gap-1 rounded-lg border-red-100 bg-red-50 px-3 py-2 text-xs font-semibold text-red-500 hover:bg-red-100"
                              >
                                {deleteReviewMutation.isPending ? (
                                  <LoaderCircle
                                    size={14}
                                    className="animate-spin"
                                  />
                                ) : (
                                  <Trash2 size={14} />
                                )}
                                Delete
                              </Button>
                            </div>
                          )}
                        </div>

                        <p className="mt-5 whitespace-pre-line text-sm leading-7 text-[#71877f]">
                          {review.comment || "No written comment provided."}
                        </p>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        </div>
      </main>
    </>
  );
}

export default ProductDetails;