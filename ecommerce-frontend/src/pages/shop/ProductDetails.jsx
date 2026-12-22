import { useEffect, useState } from "react";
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

import Navbar from "../../components/Navbar";
import CartDrawer from "../../components/CartDrawer";
import API from "../../api/axios";

const getList = (response) =>
  Array.isArray(response.data) ? response.data : response.data?.results || [];

const getImageUrl = (imagePath) => {
  if (!imagePath) return "";
  if (imagePath.startsWith("http")) return imagePath;
  return `${API.defaults.baseURL}${imagePath.replace(/^\/+/, "")}`;
};

const getLoggedInUserId = () => {
  try {
    const token = localStorage.getItem("access");
    if (!token) return null;

    const payload = token.split(".")[1];
    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");

    const decoded = JSON.parse(
      atob(normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=")),
    );

    return Number(decoded.user_id);
  } catch {
    return null;
  }
};

const getUserCart = (carts) => {
  const userId = getLoggedInUserId();

  return (
    carts.find((cart) => Number(cart.user) === userId) ||
    (carts.length === 1 ? carts[0] : null)
  );
};

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [images, setImages] = useState([]);
  const [variants, setVariants] = useState([]);
  const [inventory, setInventory] = useState([]);

  const [selectedVariant, setSelectedVariant] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");

  const [isWishlisted, setIsWishlisted] = useState(false);
  const [addingToWishlist, setAddingToWishlist] = useState(false);
  const [wishlistMessage, setWishlistMessage] = useState("");

  const [addingToCart, setAddingToCart] = useState(false);
  const [buyingNow, setBuyingNow] = useState(false);
  const [cartMessage, setCartMessage] = useState("");
  const [cartError, setCartError] = useState(false);

  // ==========================================
  // REVIEWS AND RATINGS
  // ==========================================

  const [reviews, setReviews] = useState([]);
  const [productRating, setProductRating] = useState(null);
  const [reviewsLoading, setReviewsLoading] = useState(true);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  const [editingReview, setEditingReview] = useState(null);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewMessage, setReviewMessage] = useState("");
  const [reviewError, setReviewError] = useState(false);

  const currentUserId = getLoggedInUserId();

  // ==========================================
  // LOAD PRODUCT DETAILS
  // ==========================================

  useEffect(() => {
    const fetchProductDetails = async () => {
      setLoading(true);
      setPageError("");
      setSelectedImage(0);
      setSelectedVariant(null);

      try {
        const [
          productResponse,
          imagesResponse,
          variantsResponse,
          inventoryResponse,
        ] = await Promise.all([
          API.get(`products/${id}/`),
          API.get("product-images/"),
          API.get("product-variants/"),
          API.get("inventory/"),
        ]);

        setProduct(productResponse.data);

        setImages(
          getList(imagesResponse).filter(
            (image) => Number(image.product) === Number(id),
          ),
        );

        const productVariants = getList(variantsResponse).filter(
          (variant) => Number(variant.product) === Number(id),
        );

        setVariants(productVariants);
        setInventory(getList(inventoryResponse));

        if (productVariants.length > 0) {
          setSelectedVariant(productVariants[0]);
        }
      } catch (error) {
        console.error("Product details error:", error.response?.data || error);
        setPageError("Unable to load product details.");
      } finally {
        setLoading(false);
      }
    };

    fetchProductDetails();
  }, [id]);

  // ==========================================
  // LOAD WISHLIST STATUS
  // ==========================================

  useEffect(() => {
    const fetchWishlistStatus = async () => {
      if (!localStorage.getItem("access")) {
        setIsWishlisted(false);
        return;
      }

      try {
        const [wishlistResponse, itemsResponse] = await Promise.all([
          API.get("wishlists/"),
          API.get("wishlist-items/"),
        ]);

        const wishlists = getList(wishlistResponse);
        const items = getList(itemsResponse);
        const userId = getLoggedInUserId();

        const wishlist =
          wishlists.find((item) => Number(item.user) === userId) ||
          (wishlists.length === 1 ? wishlists[0] : null);

        if (!wishlist) {
          setIsWishlisted(false);
          return;
        }

        setIsWishlisted(
          items.some(
            (item) =>
              Number(item.wishlist) === Number(wishlist.id) &&
              Number(item.product) === Number(id),
          ),
        );
      } catch (error) {
        console.error("Wishlist status error:", error.response?.data || error);
      }
    };

    if (product) fetchWishlistStatus();
  }, [product, id]);

  // ==========================================
  // LOAD REVIEWS AND PRODUCT RATING
  // ==========================================

  useEffect(() => {
    const fetchReviews = async () => {
      setReviewsLoading(true);

      try {
        const ratingResponse = await API.get("product-ratings/");
        const ratings = getList(ratingResponse);

        const currentRating = ratings.find(
          (item) => Number(item.product) === Number(id),
        );

        setProductRating(currentRating || null);

        if (localStorage.getItem("access")) {
          const reviewResponse = await API.get(`reviews/?product=${id}`);
          setReviews(getList(reviewResponse));
        } else {
          setReviews([]);
        }
      } catch (error) {
        console.error(
          "Review loading error:",
          error.response?.data || error.message,
        );
      } finally {
        setReviewsLoading(false);
      }
    };

    fetchReviews();
  }, [id]);

  // ==========================================
  // STOCK
  // ==========================================

  const getSelectedStock = () => {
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

  const handleVariantChange = (variant) => {
    setSelectedVariant(variant);
    setQuantity(1);
    setCartMessage("");
    setCartError(false);
  };

  // ==========================================
  // ADD SELECTED PRODUCT TO CART
  // ==========================================

  const addSelectedProductToCart = async () => {
    if (!localStorage.getItem("access")) {
      navigate("/login");
      return false;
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

    const cartResponse = await API.get("carts/");
    const carts = getList(cartResponse);

    let cart = getUserCart(carts);

    if (!cart) {
      if (carts.length > 0) {
        throw new Error(
          "Unable to identify your cart. Please log out and log in again.",
        );
      }

      const createResponse = await API.post("carts/", {});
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

  // ==========================================
  // ADD TO CART
  // ==========================================

  const handleAddToCart = async () => {
    if (!localStorage.getItem("access")) {
      navigate("/login");
      return;
    }

    setAddingToCart(true);
    setCartMessage("");
    setCartError(false);

    try {
      await addSelectedProductToCart();

      window.dispatchEvent(
        new CustomEvent("cartUpdated", {
          detail: { open: true },
        }),
      );

      setCartMessage("Product added to your cart successfully!");
    } catch (error) {
      console.error("Add to cart error:", error.response?.data || error);

      const apiError = error.response?.data;

      const message =
        apiError?.detail ||
        apiError?.message ||
        (typeof apiError === "object"
          ? Object.values(apiError).flat().join(" ")
          : null) ||
        error.message ||
        "Unable to add product to cart.";

      setCartError(true);
      setCartMessage(message);
    } finally {
      setAddingToCart(false);
    }
  };

  // ==========================================
  // BUY NOW
  // ==========================================

  const handleBuyNow = async () => {
    if (!localStorage.getItem("access")) {
      navigate("/login");
      return;
    }

    setBuyingNow(true);
    setCartMessage("");
    setCartError(false);

    try {
      await addSelectedProductToCart();

      window.dispatchEvent(new Event("cartUpdated"));

      navigate("/checkout");
    } catch (error) {
      console.error("Buy now error:", error.response?.data || error);

      const apiError = error.response?.data;

      const message =
        apiError?.detail ||
        apiError?.message ||
        (typeof apiError === "object"
          ? Object.values(apiError).flat().join(" ")
          : null) ||
        error.message ||
        "Unable to proceed. Please try again.";

      setCartError(true);
      setCartMessage(message);
    } finally {
      setBuyingNow(false);
    }
  };

  // ==========================================
  // WISHLIST
  // ==========================================

  const handleWishlist = async () => {
    if (!localStorage.getItem("access")) {
      navigate("/login");
      return;
    }

    setAddingToWishlist(true);
    setWishlistMessage("");

    try {
      const [wishlistResponse, itemsResponse] = await Promise.all([
        API.get("wishlists/"),
        API.get("wishlist-items/"),
      ]);

      const wishlists = getList(wishlistResponse);
      const items = getList(itemsResponse);
      const userId = getLoggedInUserId();

      let wishlist =
        wishlists.find((item) => Number(item.user) === userId) ||
        (wishlists.length === 1 ? wishlists[0] : null);

      if (!wishlist) {
        const createResponse = await API.post("wishlists/", {});
        wishlist = createResponse.data;
      }

      const existingItems = items.filter(
        (item) =>
          Number(item.wishlist) === Number(wishlist.id) &&
          Number(item.product) === Number(id),
      );

      if (existingItems.length > 0) {
        await Promise.all(
          existingItems.map((item) => API.delete(`wishlist-items/${item.id}/`)),
        );

        setIsWishlisted(false);
        setWishlistMessage("Removed from your wishlist.");
      } else {
        await API.post("wishlist-items/", {
          wishlist: wishlist.id,
          product: Number(id),
        });

        setIsWishlisted(true);
        setWishlistMessage("Added to your wishlist!");
      }
    } catch (error) {
      console.error("Wishlist error:", error.response?.data || error);

      setWishlistMessage(
        error.response?.data?.detail ||
          "Unable to update wishlist. Please try again.",
      );
    } finally {
      setAddingToWishlist(false);
    }
  };

  // ==========================================
  // REVIEW FUNCTIONS
  // ==========================================

  const refreshReviews = async () => {
    const [reviewResponse, ratingResponse] = await Promise.all([
      API.get(`reviews/?product=${id}`),
      API.get("product-ratings/"),
    ]);

    setReviews(getList(reviewResponse));

    const ratings = getList(ratingResponse);

    const currentRating = ratings.find(
      (item) => Number(item.product) === Number(id),
    );

    setProductRating(currentRating || null);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();

    if (!localStorage.getItem("access")) {
      navigate("/login");
      return;
    }

    setSubmittingReview(true);
    setReviewError(false);
    setReviewMessage("");

    try {
      const payload = {
        product: Number(id),
        rating: Number(reviewRating),
        comment: reviewComment.trim(),
      };

      if (editingReview) {
        await API.patch(`reviews/${editingReview.id}/`, payload);
      } else {
        await API.post("reviews/", payload);
      }

      setEditingReview(null);
      setReviewRating(5);
      setReviewComment("");

      setReviewMessage(
        editingReview
          ? "Your review was updated successfully."
          : "Your review was submitted successfully.",
      );

      await refreshReviews();
    } catch (error) {
      console.error("Review submission error:", error.response?.data);

      const data = error.response?.data;

      const message =
        data?.detail ||
        data?.message ||
        (typeof data === "object"
          ? Object.values(data).flat().join(" ")
          : null) ||
        "Unable to submit your review.";

      setReviewError(true);
      setReviewMessage(message);
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleEditReview = (review) => {
    setEditingReview(review);
    setReviewRating(Number(review.rating));
    setReviewComment(review.comment || "");
    setReviewMessage("");

    document
      .getElementById("review-form")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDeleteReview = async (reviewId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete your review?",
    );

    if (!confirmed) return;

    try {
      await API.delete(`reviews/${reviewId}/`);

      await refreshReviews();

      setEditingReview(null);
      setReviewMessage("Your review was deleted successfully.");
      setReviewError(false);
    } catch (error) {
      console.error("Delete review error:", error.response?.data);

      setReviewMessage(
        error.response?.data?.detail || "Unable to delete your review.",
      );

      setReviewError(true);
    }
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

          <p className="mt-3 text-sm text-[#78918b]">{pageError}</p>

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

          {/* =====================================
              PRODUCT DETAILS
          ===================================== */}

          <div className="grid gap-9 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
            {/* PRODUCT GALLERY */}

            {/* PRODUCT GALLERY */}

            <section className="w-full min-w-0">
              {/* MAIN PRODUCT IMAGE */}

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
                  disabled={addingToWishlist}
                  aria-label="Toggle wishlist"
                  className="absolute right-5 top-5 flex h-12 w-12 items-center justify-center rounded-full border border-[#f4efe4] bg-white text-[#1f5c46] shadow-sm transition hover:scale-105 hover:text-red-500 disabled:opacity-50"
                >
                  {addingToWishlist ? (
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

              {/* PRODUCT RATING PREVIEW */}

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
                    disabled={!inStock || quantity >= stock}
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
                  disabled={!inStock || addingToCart || buyingNow}
                  className="flex min-h-[56px] items-center justify-center gap-3 rounded-full bg-[#10261f] px-5 text-sm font-semibold text-white shadow-md transition hover:bg-[#1f5c46] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {addingToCart ? (
                    <LoaderCircle size={19} className="animate-spin" />
                  ) : (
                    <ShoppingCart size={19} />
                  )}

                  {addingToCart ? "Adding..." : "Add to Cart"}
                </button>

                <button
                  type="button"
                  onClick={handleBuyNow}
                  disabled={!inStock || addingToCart || buyingNow}
                  className="flex min-h-[56px] items-center justify-center gap-3 rounded-full border-2 border-[#1f5c46] bg-white px-5 text-sm font-bold text-[#1f5c46] transition hover:bg-[#1f5c46] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {buyingNow ? (
                    <LoaderCircle size={19} className="animate-spin" />
                  ) : (
                    <Zap size={19} />
                  )}

                  {buyingNow ? "Processing..." : "Buy Now"}
                </button>
              </div>

              {/* WISHLIST */}

              <button
                type="button"
                onClick={handleWishlist}
                disabled={addingToWishlist}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-full border border-[#dfe5d6] bg-white py-3.5 text-sm font-semibold text-[#1f5c46] transition hover:border-[#1f5c46] hover:text-[#1f5c46] disabled:opacity-50"
              >
                {addingToWishlist ? (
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

          {/* =====================================
              CUSTOMER REVIEWS AND RATINGS
          ===================================== */}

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
                <form onSubmit={handleReviewSubmit} className="mt-7">
                  <label className="text-sm font-semibold text-[#10261f]">
                    Your rating
                  </label>

                  <div className="mt-3 flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(star)}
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

                  <p className="mt-2 text-xs text-[#82958e]">
                    {reviewRating} out of 5 stars
                  </p>

                  <label
                    htmlFor="reviewComment"
                    className="mt-6 block text-sm font-semibold text-[#10261f]"
                  >
                    Your experience (optional)
                  </label>

                  <textarea
                    id="reviewComment"
                    rows={4}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Tell us what you liked about this product..."
                    className="mt-3 w-full resize-none rounded-2xl border border-[#dfe5d6] bg-[#fbfcfb] p-4 text-sm text-[#10261f] outline-none transition placeholder:text-gray-400 focus:border-[#1f5c46] focus:ring-2 focus:ring-[#1f5c46]/10"
                  />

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
                    <button
                      type="submit"
                      disabled={submittingReview}
                      className="flex items-center gap-2 rounded-full bg-[#10261f] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#1f5c46] disabled:opacity-50"
                    >
                      {submittingReview && (
                        <LoaderCircle size={17} className="animate-spin" />
                      )}

                      {submittingReview
                        ? "Saving..."
                        : editingReview
                          ? "Update review"
                          : "Submit review"}
                    </button>

                    {editingReview && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingReview(null);
                          setReviewRating(5);
                          setReviewComment("");
                          setReviewMessage("");
                        }}
                        className="rounded-full border border-[#dfe5d6] px-6 py-3 text-sm font-semibold text-[#1f5c46] hover:bg-[#f4efe4]"
                      >
                        Cancel
                      </button>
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
                              <button
                                type="button"
                                onClick={() => handleEditReview(review)}
                                className="flex items-center gap-1 rounded-lg bg-[#f4efe4] px-3 py-2 text-xs font-semibold text-[#1f5c46] hover:bg-[#dfe5d6]"
                              >
                                <Pencil size={14} />
                                Edit
                              </button>

                              <button
                                type="button"
                                onClick={() => handleDeleteReview(review.id)}
                                className="flex items-center gap-1 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-500 hover:bg-red-100"
                              >
                                <Trash2 size={14} />
                                Delete
                              </button>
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
