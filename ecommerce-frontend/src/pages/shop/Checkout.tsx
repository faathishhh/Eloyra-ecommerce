
import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import { useForm, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { AxiosError } from "axios";
import toast from "react-hot-toast";
import {
  MapPin,
  Plus,
  ShoppingBag,
  Truck,
  ShieldCheck,
  ArrowLeft,
  ArrowRight,
  LoaderCircle,
  Tag,
  CheckCircle2,
  Home,
  X,
  Wallet,
  CreditCard,
} from "lucide-react";

import Navbar from "../../components/Navbar";
import API from "../../api/axios";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

// TYPES
interface AddressFormData {
  full_name: string;
  phone: string;
  address_line: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
}

interface Address extends AddressFormData {
  id: number | string;
}

interface Product {
  id: number | string;
  name: string;
  price?: number | string | null;
}

interface ProductVariant {
  id: number | string;
  product: number | string;
  colour?: string | null;
  size?: string | null;
}

interface ProductImage {
  id: number | string;
  product: number | string;
  image?: string | null;
}

interface Cart {
  id: number | string;
  user: number | string;
}

interface CartItem {
  id: number | string;
  cart: number | string;
  variant: number | string;
  quantity: number | string;
  variantDetails: ProductVariant | null;
  productDetails: Product | null;
  image: string;
}

interface Coupon {
  id: number | string;
  code: string;
  discount_percentage: number | string;
  is_active: boolean;
  expiry_date?: string | null;
}

interface CheckoutData {
  addresses: Address[];
  coupons: Coupon[];
  cartItems: CartItem[];
}

interface ApiList<T> {
  results?: T[];
}

interface ApiErrorData {
  detail?: string;
  [key: string]: unknown;
}



interface PlaceOrderVariables {
  address: Address;
  items: CartItem[];
  paymentMethod: string;
}

interface CreatedOrder {
  id: number | string;
  [key: string]: unknown;
}

interface PlaceOrderResult {
  createdOrder: CreatedOrder;
  actualFailures: { result: PromiseRejectedResult; item: CartItem }[];
}

// ADDRESS VALIDATION
const addressSchema = z.object({
  full_name: z.string().trim().min(1, "Please enter your full name."),
  phone: z.string().trim().min(1, "Please enter your phone number."),
  address_line: z
    .string()
    .trim()
    .min(1, "Please enter your house/street address."),
  city: z.string().trim().min(1, "Please enter your city."),
  state: z.string().trim().min(1, "Please enter your state."),
  pincode: z.string().trim().min(1, "Please enter your PIN code."),
  country: z.string().trim().min(1, "Please enter your country."),
});

type AddressFieldName = keyof AddressFormData;

const emptyAddress: AddressFormData = {
  full_name: "",
  phone: "",
  address_line: "",
  city: "",
  state: "",
  pincode: "",
  country: "India",
};

// API RESPONSE HELPER


const getList = <T,>(
  response: { data: T[] | ApiList<T> },
): T[] => {
  const data = response.data;

  return Array.isArray(data) ? data : data.results || [];
};

// GET LOGGED-IN USER
const getLoggedInUserId = (): number | null => {
  try {
    const token = localStorage.getItem("access");
    if (!token) return null;

    const payload = token.split(".")[1];
    if (!payload) return null;

    const decoded = JSON.parse(
      atob(payload.replace(/-/g, "+").replace(/_/g, "/")),
    ) as { user_id?: number | string };

    return decoded.user_id ? Number(decoded.user_id) : null;
  } catch {
    return null;
  }
};

// IMAGE URL HELPER
const getImageUrl = (path?: string | null): string => {
  if (!path) return "";
  if (path.startsWith("http")) return path;

  return `${API.defaults.baseURL}${path.replace(/^\/+/, "")}`;
};

// FETCH CHECKOUT DATA
const fetchCheckoutData = async (): Promise<CheckoutData> => {
  const [
    addressRes,
    cartRes,
    cartItemsRes,
    productsRes,
    variantsRes,
    imagesRes,
    couponsRes,
  ] = await Promise.all([
    API.get<Address[] | ApiList<Address>>("addresses/"),
    API.get<Cart[] | ApiList<Cart>>("carts/"),
    API.get<CartItem[] | ApiList<CartItem>>("cart-items/"),
    API.get<Product[] | ApiList<Product>>("products/"),
    API.get<ProductVariant[] | ApiList<ProductVariant>>("product-variants/"),
    API.get<ProductImage[] | ApiList<ProductImage>>("product-images/"),
    API.get<Coupon[] | ApiList<Coupon>>("coupons/").catch((error: unknown) => {
      const axiosError = error as AxiosError<ApiErrorData>;

      console.error(
        "Coupons API Error:",
        axiosError.response?.data || axiosError.message,
      );

      return { data: [] as Coupon[] };
    }),
  ]);

  const addresses = getList(addressRes);
  const carts = getList(cartRes);
  const allItems = getList(cartItemsRes);
  const products = getList(productsRes);
  const variants = getList(variantsRes);
  const images = getList(imagesRes);
  const coupons = getList(couponsRes);

  const userId = getLoggedInUserId();

  const customerCart = carts.find(
    (cart) => Number(cart.user) === userId,
  );

  if (!customerCart) {
    return {
      addresses,
      coupons,
      cartItems: [],
    };
  }

  const customerItems = allItems.filter(
    (item) => Number(item.cart) === Number(customerCart.id),
  );

  const cartItems: CartItem[] = customerItems
    .map((item) => {
      const variant = variants.find(
        (v) => Number(v.id) === Number(item.variant),
      );

      const product = products.find(
        (p) => Number(p.id) === Number(variant?.product),
      );

      const productImage = images.find(
        (image) => Number(image.product) === Number(product?.id),
      );

      return {
        ...item,
        variantDetails: variant || null,
        productDetails: product || null,
        image: productImage?.image || "",
      };
    })
    .filter((item) => item.productDetails !== null);

  return {
    addresses,
    coupons,
    cartItems,
  };
};

function Checkout() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // LOCAL STATES
  const [selectedAddress, setSelectedAddress] = useState("");
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);

  // REACT HOOK FORM + ZOD
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<AddressFormData>({
    resolver: zodResolver(addressSchema),
    defaultValues: emptyAddress,
    mode: "onSubmit",
  });

  // TANSTACK QUERY
  const {
    data: checkoutData,
    isPending: loading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery<CheckoutData, AxiosError<ApiErrorData>>({
    queryKey: ["checkout-data"],
    queryFn: fetchCheckoutData,
    staleTime: 1000 * 60 * 2,
  });

  const addresses = checkoutData?.addresses || [];
  const cartItems = checkoutData?.cartItems || [];
  const coupons = checkoutData?.coupons || [];

  // AUTO SELECT FIRST ADDRESS
  useEffect(() => {
    if (addresses.length > 0 && !selectedAddress) {
      setSelectedAddress(String(addresses[0].id));
    }
  }, [addresses, selectedAddress]);

  // ADD ADDRESS MUTATION
  const addAddressMutation = useMutation<
    Address,
    AxiosError<ApiErrorData>,
    AddressFormData
  >({
    mutationFn: async (newAddress) => {
      const response = await API.post<Address>("addresses/", newAddress);
      return response.data;
    },

    onSuccess: async (newAddress) => {
      toast.success("Address added successfully.");

      await queryClient.invalidateQueries({
        queryKey: ["checkout-data"],
      });

      if (newAddress?.id) {
        setSelectedAddress(String(newAddress.id));
      }

      reset(emptyAddress);
      setShowAddressForm(false);
    },

    onError: (error) => {
      console.error("Add address error:", error.response?.data || error);

      const data = error.response?.data;

      if (data && typeof data === "object" && !data.detail) {
        Object.entries(data).forEach(([field, messages]) => {
          if (field in emptyAddress) {
            setError(field as AddressFieldName, {
              type: "server",
              message: Array.isArray(messages)
                ? String(messages[0])
                : String(messages),
            });
          }
        });
      }

      const firstError =
        data && typeof data === "object"
          ? Object.values(data).flat()[0]
          : null;

      toast.error(
        typeof firstError === "string"
          ? firstError
          : data?.detail || "Unable to save your address.",
      );
    },
  });

  // PLACE ORDER MUTATION
  const placeOrderMutation = useMutation<
    PlaceOrderResult,
    AxiosError<ApiErrorData> | Error,
    PlaceOrderVariables
  >({
    mutationFn: async ({ address, items }) => {
      const orderResponse = await API.post<CreatedOrder>("orders/", {
        address_id: Number(address.id),
      });

      const createdOrder = orderResponse.data;

      if (!createdOrder?.id) {
        throw new Error("Order was created but its details were not returned.");
      }

      // CLEAR CART AFTER SUCCESSFUL ORDER CREATION
      const deleteResults = await Promise.allSettled(
        items.map((item) => API.delete(`cart-items/${item.id}/`)),
      );

      const failedDeletes = deleteResults
        .map((result, index) => ({
          result,
          item: items[index],
        }))
        .filter(
          (entry): entry is {
            result: PromiseRejectedResult;
            item: CartItem;
          } => entry.result.status === "rejected",
        );

      const actualFailures = failedDeletes.filter(({ result, item }) => {
        const reason = result.reason as AxiosError<unknown>;
        const errorData = reason?.response?.data;

        const errorMessage =
          typeof errorData === "string"
            ? errorData
            : JSON.stringify(errorData || "");

        const alreadyDeleted =
          reason?.response?.status === 404 ||
          errorMessage.includes("DoesNotExist") ||
          errorMessage.includes("CartItem matching query does not exist");

        if (alreadyDeleted) {
          console.log(`Cart item ${item.id} was already deleted.`);
        }

        return !alreadyDeleted;
      });

      return {
        createdOrder,
        actualFailures,
      };
    },

    onSuccess: async ({ createdOrder, actualFailures }, variables) => {
      toast.success("Your order has been placed!");

      if (actualFailures.length > 0) {
        console.error("Cart clearing failures:", actualFailures);
        toast.error("Order placed, but some cart items could not be cleared.");
      }

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["checkout-data"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["cart-page"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["cart-drawer"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["navbar-cart-count"],
        }),
      ]);

      window.dispatchEvent(new Event("cartUpdated"));

      navigate("/order-confirmation", {
        replace: true,
        state: {
          order: createdOrder,
          paymentMethod: variables.paymentMethod,
        },
      });
    },

    onError: (error) => {
      const axiosError = error as AxiosError<ApiErrorData>;
      console.error(
        "Order placement error:",
        axiosError.response?.data || error,
      );

      const data = axiosError.response?.data;

      const firstError =
        data && typeof data === "object"
          ? Object.values(data).flat()[0]
          : null;

      toast.error(
        typeof firstError === "string"
          ? firstError
          : data?.detail || error.message || "Unable to place your order.",
      );
    },
  });

  const savingAddress = addAddressMutation.isPending;
  const placingOrder = placeOrderMutation.isPending;

  // PRICE CALCULATIONS
  const subtotal = useMemo(
    () =>
      cartItems.reduce(
        (total, item) =>
          total +
          Number(item.productDetails?.price || 0) *
          Number(item.quantity || 0),
        0,
      ),
    [cartItems],
  );

  const discount = appliedCoupon
    ? (subtotal * Number(appliedCoupon.discount_percentage || 0)) / 100
    : 0;

  const estimatedTotal = Math.max(0, subtotal - discount);

  const totalQuantity = cartItems.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0,
  );

  const selectedAddressDetails = addresses.find(
    (address) => String(address.id) === String(selectedAddress),
  );

  // ADD ADDRESS
  const handleAddAddress: SubmitHandler<AddressFormData> = (formData) => {
    addAddressMutation.mutate(formData);
  };

  const handleCloseAddressForm = () => {
    reset(emptyAddress);
    setShowAddressForm(false);
  };

  // APPLY COUPON
  const handleApplyCoupon = () => {
    if (!couponCode.trim()) {
      toast.error("Please enter a coupon code.");
      return;
    }

    if (!coupons.length) {
      toast.error("No coupons are currently available.");
      return;
    }

    const coupon = coupons.find(
      (item) => item.code?.toUpperCase() === couponCode.trim().toUpperCase(),
    );

    if (!coupon) {
      toast.error("Invalid coupon code.");
      return;
    }

    if (!coupon.is_active) {
      toast.error("This coupon is no longer active.");
      return;
    }

    if (
      !coupon.expiry_date ||
      new Date(coupon.expiry_date).getTime() <= Date.now()
    ) {
      toast.error("This coupon has expired.");
      return;
    }

    if (Number(coupon.discount_percentage) <= 0) {
      toast.error("This coupon has no valid discount.");
      return;
    }

    setAppliedCoupon(coupon);
    setCouponCode(coupon.code);

    toast.success(
      `${coupon.code} applied! ${coupon.discount_percentage}% discount.`,
    );
  };

  // REMOVE COUPON
  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode("");
    toast.success("Coupon removed.");
  };

  // PLACE ORDER
  const handlePlaceOrder = () => {
    if (!cartItems.length) {
      toast.error("Your cart is empty.");
      return;
    }

    if (!selectedAddressDetails) {
      toast.error("Please select a delivery address.");
      return;
    }

    if (paymentMethod !== "COD") {
      toast.error("Please select a supported payment method.");
      return;
    }

    const requiredFields = [
      selectedAddressDetails.full_name,
      selectedAddressDetails.phone,
      selectedAddressDetails.address_line,
      selectedAddressDetails.city,
      selectedAddressDetails.state,
      selectedAddressDetails.pincode,
    ];

    if (requiredFields.some((field) => !String(field || "").trim())) {
      toast.error("Please complete your delivery address in My Profile.");
      return;
    }

    placeOrderMutation.mutate({
      address: selectedAddressDetails,
      items: cartItems,
      paymentMethod,
    });
  };

  // LOADING SCREEN
  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8faf8]">
        <Navbar />

        <div className="flex min-h-[65vh] flex-col items-center justify-center">
          <LoaderCircle size={34} className="animate-spin text-[#1f5c46]" />

          <p className="mt-4 text-sm text-gray-500">
            Preparing your checkout...
          </p>
        </div>
      </div>
    );
  }

  // ERROR SCREEN
  if (isError) {
    return (
      <div className="min-h-screen bg-[#f8faf8]">
        <Navbar />

        <div className="flex min-h-[65vh] flex-col items-center justify-center px-6 text-center">
          <ShoppingBag size={38} className="text-[#1f5c46]" />

          <h2 className="mt-5 font-serif text-3xl text-[#10261f]">
            Unable to load checkout
          </h2>

          <p className="mt-3 max-w-md text-sm text-gray-500">
            {error?.response?.data?.detail ||
              error?.message ||
              "Please check your connection and try again."}
          </p>

          <Button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#10261f] px-7 py-3 text-sm font-semibold text-white hover:bg-[#1f5c46] disabled:opacity-60"
          >
            {isFetching && <LoaderCircle size={16} className="animate-spin" />}
            Try again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8faf8]">
      <Navbar />

      {/* HERO SECTION */}
      <section className="bg-[#10261f]">
        <div className="mx-auto max-w-7xl px-6 py-12 md:px-12 lg:px-20">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#b8e3d5]">
            ELYORA / CHECKOUT
          </p>

          <h1 className="mt-4 font-serif text-4xl text-white md:text-5xl">
            Almost yours
            <span className="text-[#b8e3d5]">.</span>
          </h1>

          <p className="mt-4 text-sm text-white/60">
            Confirm your delivery details and review your order.
          </p>

          <div className="mt-9 flex max-w-md items-center gap-3">
            <div className="h-1 flex-1 rounded-full bg-[#b8e3d5]" />
            <div className="h-1 flex-1 rounded-full bg-[#b8e3d5]" />
            <div className="h-1 flex-1 rounded-full bg-white/20" />
          </div>

          <div className="mt-3 flex max-w-md justify-between text-[10px] font-medium uppercase tracking-wider">
            <span className="text-white/50">Shopping bag</span>
            <span className="text-[#b8e3d5]">Checkout</span>
            <span className="text-white/40">Confirmation</span>
          </div>
        </div>
      </section>

      {/* MAIN CONTENT */}
      <main className="mx-auto max-w-7xl px-6 py-10 md:px-12 lg:px-20">
        <Link
          to="/cart"
          className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-[#1f5c46] hover:text-[#10261f]"
        >
          <ArrowLeft size={17} />
          Back to shopping bag
        </Link>

        {!cartItems.length ? (
          <div className="rounded-3xl border border-[#dfe5d6] bg-white px-6 py-16 text-center">
            <ShoppingBag size={42} className="mx-auto text-[#1f5c46]" />

            <h2 className="mt-5 font-serif text-3xl text-[#10261f]">
              Your bag is empty
            </h2>

            <p className="mt-3 text-sm text-gray-500">
              Add some products before proceeding to checkout.
            </p>

            <Link
              to="/products"
              className="mt-7 inline-flex rounded-full bg-[#10261f] px-7 py-3 text-sm font-semibold text-white hover:bg-[#1f5c46]"
            >
              Explore products
            </Link>
          </div>
        ) : (
          <div className="grid items-start gap-8 lg:grid-cols-3">
            <div className="space-y-7 lg:col-span-2">
              {/* DELIVERY ADDRESS */}
              <section className="rounded-2xl border border-[#dfe5d6] bg-white p-6 shadow-sm sm:p-7">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#1f5c46]">
                      Step 01
                    </p>

                    <h2 className="mt-2 text-xl font-bold text-[#10261f]">
                      Delivery address
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                      Where should we deliver your order?
                    </p>
                  </div>

                  <MapPin className="text-[#1f5c46]" size={24} />
                </div>

                {addresses.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[#dfe5d6] p-7 text-center">
                    <Home size={30} className="mx-auto text-[#1f5c46]" />

                    <p className="mt-3 font-semibold text-[#10261f]">
                      No saved address
                    </p>

                    <p className="mt-1 text-sm text-gray-500">
                      Add a delivery address to continue.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {addresses.map((address) => (
                      <label
                        key={address.id}
                        className={`flex cursor-pointer gap-4 rounded-xl border p-4 transition ${String(selectedAddress) === String(address.id)
                          ? "border-[#1f5c46] bg-[#f4efe4]"
                          : "border-gray-200 hover:border-[#b8d9cc]"
                          }`}
                      >
                        <input
                          type="radio"
                          name="deliveryAddress"
                          value={address.id}
                          checked={
                            String(selectedAddress) === String(address.id)
                          }
                          onChange={(e) => setSelectedAddress(e.target.value)}
                          className="mt-1 accent-[#1f5c46]"
                        />

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-[#10261f]">
                              {address.full_name || "Name not provided"}
                            </span>

                            {String(selectedAddress) === String(address.id) && (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1f5c46]">
                                <CheckCircle2 size={14} />
                                Selected
                              </span>
                            )}
                          </div>

                          <p className="mt-2 text-sm leading-6 text-gray-500">
                            {address.address_line}
                            {address.city ? `, ${address.city}` : ""}
                            {address.state ? `, ${address.state}` : ""}
                            {address.pincode ? ` - ${address.pincode}` : ""}
                            {address.country ? `, ${address.country}` : ""}
                          </p>

                          <p className="mt-1 text-sm text-gray-500">
                            Phone: {address.phone || "Not provided"}
                          </p>
                        </div>
                      </label>
                    ))}
                  </div>
                )}

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    if (showAddressForm) {
                      handleCloseAddressForm();
                    } else {
                      reset(emptyAddress);
                      setShowAddressForm(true);
                    }
                  }}
                  className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#1f5c46] px-5 py-3 text-sm font-semibold text-[#1f5c46] transition hover:bg-[#f4efe4]"
                >
                  {showAddressForm ? <X size={16} /> : <Plus size={16} />}
                  {showAddressForm ? "Close form" : "Add new address"}
                </Button>

                {/* ADD ADDRESS FORM */}
                {showAddressForm && (
                  <form
                    onSubmit={handleSubmit(handleAddAddress)}
                    className="mt-6 border-t border-gray-100 pt-6"
                  >
                    <h3 className="mb-4 font-bold text-[#10261f]">
                      New delivery address
                    </h3>

                    <div className="grid gap-4 sm:grid-cols-2">
                      {(
                        [
                          ["full_name", "Full name"],
                          ["phone", "Phone number"],
                          ["city", "City"],
                          ["state", "State"],
                          ["pincode", "PIN code"],
                          ["country", "Country"],
                        ] as [AddressFieldName, string][]
                      ).map(([name, label]) => (
                        <div key={name} className="space-y-2">
                          <Label
                            htmlFor={`address-${name}`}
                            className="text-sm font-medium text-[#10261f]"
                          >
                            {label}
                          </Label>

                          <Input
                            id={`address-${name}`}
                            {...register(name)}
                            aria-invalid={!!errors[name]}
                            className="h-12 rounded-xl border-gray-200 px-4 text-sm focus-visible:ring-[#1f5c46]"
                          />

                          {errors[name] && (
                            <p className="text-xs text-red-600">
                              {errors[name].message}
                            </p>
                          )}
                        </div>
                      ))}

                      <div className="space-y-2 sm:col-span-2">
                        <Label
                          htmlFor="address-address_line"
                          className="text-sm font-medium text-[#10261f]"
                        >
                          House / Street address
                        </Label>

                        <Textarea
                          id="address-address_line"
                          {...register("address_line")}
                          rows={3}
                          aria-invalid={!!errors.address_line}
                          className="min-h-24 resize-none rounded-xl border-gray-200 px-4 py-3 text-sm focus-visible:ring-[#1f5c46]"
                        />

                        {errors.address_line && (
                          <p className="text-xs text-red-600">
                            {errors.address_line.message}
                          </p>
                        )}
                      </div>
                    </div>

                    <Button
                      type="submit"
                      disabled={savingAddress}
                      className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#10261f] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1f5c46] disabled:opacity-60"
                    >
                      {savingAddress && (
                        <LoaderCircle size={16} className="animate-spin" />
                      )}

                      {savingAddress ? "Saving..." : "Save address"}
                    </Button>
                  </form>
                )}
              </section>

              {/* PAYMENT METHOD */}
              <section className="rounded-2xl border border-[#dfe5d6] bg-white p-6 shadow-sm sm:p-7">
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#1f5c46]">
                      Step 02
                    </p>

                    <h2 className="mt-2 text-xl font-bold text-[#10261f]">
                      Payment method
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                      Choose how you would like to pay.
                    </p>
                  </div>

                  <Wallet size={25} className="text-[#1f5c46]" />
                </div>

                <div className="space-y-3">
                  <label
                    className={`flex cursor-pointer items-center gap-4 rounded-xl border p-5 transition ${paymentMethod === "COD"
                      ? "border-[#1f5c46] bg-[#f4efe4]"
                      : "border-gray-200 hover:border-[#b8d9cc]"
                      }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="COD"
                      checked={paymentMethod === "COD"}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="accent-[#1f5c46]"
                    />

                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#dfe5d6] text-[#1f5c46]">
                      <Truck size={22} />
                    </div>

                    <div className="flex-1">
                      <p className="font-bold text-[#10261f]">
                        Cash on Delivery
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        Pay when your order arrives.
                      </p>
                    </div>

                    {paymentMethod === "COD" && (
                      <CheckCircle2 size={20} className="text-[#1f5c46]" />
                    )}
                  </label>

                  <div className="flex cursor-not-allowed items-center gap-4 rounded-xl border border-gray-200 bg-gray-50 p-5 opacity-70">
                    <input
                      type="radio"
                      name="paymentMethod"
                      disabled
                      className="accent-[#1f5c46]"
                    />

                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gray-200 text-gray-500">
                      <CreditCard size={22} />
                    </div>

                    <div className="flex-1">
                      <p className="font-bold text-[#10261f]">
                        UPI / Online Payment
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        Online payment is not available yet.
                      </p>
                    </div>

                    <span className="rounded-full bg-gray-200 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-gray-500">
                      Coming soon
                    </span>
                  </div>
                </div>

                <div className="mt-5 flex items-start gap-3 rounded-xl bg-[#f4efe4] p-4">
                  <ShieldCheck
                    size={19}
                    className="mt-0.5 shrink-0 text-[#1f5c46]"
                  />

                  <p className="text-xs leading-5 text-gray-600">
                    Your selected payment preference is shown during checkout.
                    Payment registration is subject to the available backend
                    functionality.
                  </p>
                </div>
              </section>

              {/* COUPON SECTION */}
              <section className="rounded-2xl border border-[#dfe5d6] bg-white p-6 shadow-sm sm:p-7">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-[#f4efe4] p-3 text-[#1f5c46]">
                    <Tag size={21} />
                  </div>

                  <div>
                    <h2 className="font-bold text-[#10261f]">Have a coupon?</h2>

                    <p className="mt-1 text-xs text-gray-500">
                      Apply an available promotional code.
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                  <Input
                    value={couponCode}
                    onChange={(e) =>
                      setCouponCode(e.target.value.toUpperCase())
                    }
                    disabled={!!appliedCoupon}
                    placeholder="Enter coupon code"
                    className="h-12 min-w-0 flex-1 rounded-xl border-gray-200 px-4 text-sm uppercase focus-visible:ring-[#1f5c46] disabled:bg-gray-100"
                  />

                  {appliedCoupon ? (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleRemoveCoupon}
                      className="rounded-xl border-red-200 px-6 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 hover:text-red-700"
                    >
                      Remove
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      onClick={handleApplyCoupon}
                      className="rounded-xl bg-[#10261f] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1f5c46]"
                    >
                      Apply coupon
                    </Button>
                  )}
                </div>

                {appliedCoupon && (
                  <div className="mt-4 flex items-center gap-2 rounded-xl bg-[#f4efe4] p-3 text-sm text-[#1f5c46]">
                    <CheckCircle2 size={18} />

                    <span>
                      {appliedCoupon.code} applied successfully -
                      {appliedCoupon.discount_percentage}% off.
                    </span>
                  </div>
                )}

                {!appliedCoupon && coupons.length > 0 && (
                  <div className="mt-5">
                    <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
                      Available coupons
                    </p>

                    <div className="flex flex-wrap gap-2">
                      {coupons
                        .filter(
                          (coupon) =>
                            coupon.is_active &&
                            coupon.expiry_date &&
                            new Date(coupon.expiry_date).getTime() > Date.now(),
                        )
                        .map((coupon) => (
                          <Button
                            key={coupon.id}
                            type="button"
                            variant="outline"
                            onClick={() => setCouponCode(coupon.code)}
                            className="h-auto rounded-lg border-dashed border-[#1f5c46] px-3 py-2 text-xs font-semibold text-[#1f5c46] hover:bg-[#f4efe4]"
                          >
                            {coupon.code} · {coupon.discount_percentage}% OFF
                          </Button>
                        ))}
                    </div>
                  </div>
                )}

                {coupons.length === 0 && (
                  <p className="mt-4 text-xs text-gray-400">
                    No coupons are currently available.
                  </p>
                )}
              </section>

              {/* ORDER ITEMS */}
              <section className="rounded-2xl border border-[#dfe5d6] bg-white p-6 shadow-sm sm:p-7">
                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#1f5c46]">
                      Step 03
                    </p>

                    <h2 className="mt-2 text-xl font-bold text-[#10261f]">
                      Review your items
                    </h2>
                  </div>

                  <span className="rounded-full bg-[#f4efe4] px-3 py-1 text-xs font-semibold text-[#1f5c46]">
                    {totalQuantity} items
                  </span>
                </div>

                <div className="divide-y divide-gray-100">
                  {cartItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex gap-4 py-4 first:pt-0 last:pb-0"
                    >
                      <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#f4efe4]">
                        {item.image ? (
                          <img
                            src={getImageUrl(item.image)}
                            alt={item.productDetails?.name || "Product"}
                            className="h-full w-full object-contain p-2"
                          />
                        ) : (
                          <ShoppingBag className="text-gray-300" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="font-semibold text-[#10261f]">
                          {item.productDetails?.name}
                        </h3>

                        <p className="mt-1 text-xs text-gray-500">
                          {[
                            item.variantDetails?.colour,
                            item.variantDetails?.size,
                          ]
                            .filter(Boolean)
                            .join(" / ") || "Standard variant"}
                        </p>

                        <p className="mt-1 text-xs text-gray-400">
                          Quantity: {item.quantity}
                        </p>
                      </div>

                      <p className="shrink-0 font-bold text-[#10261f]">
                        ₹
                        {(
                          Number(item.productDetails?.price || 0) *
                          Number(item.quantity || 0)
                        ).toFixed(2)}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* ORDER SUMMARY */}
            <aside className="lg:sticky lg:top-28">
              <div className="overflow-hidden rounded-2xl border border-[#dfe5d6] bg-white shadow-sm">
                <div className="bg-[#10261f] px-6 py-6">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b8e3d5]">
                    ELYORA
                  </p>

                  <h2 className="mt-2 font-serif text-2xl text-white">
                    Order summary
                  </h2>
                </div>

                <div className="p-6">
                  <div className="flex justify-between text-sm text-gray-500">
                    <span>Subtotal ({totalQuantity} items)</span>

                    <span className="font-semibold text-[#10261f]">
                      ₹{subtotal.toFixed(2)}
                    </span>
                  </div>

                  <div className="mt-4 flex justify-between text-sm text-gray-500">
                    <span>
                      Discount {appliedCoupon ? `(${appliedCoupon.code})` : ""}
                    </span>

                    <span className="font-semibold text-[#1f5c46]">
                      -₹{discount.toFixed(2)}
                    </span>
                  </div>

                  <div className="mt-4 flex justify-between text-sm text-gray-500">
                    <span>Shipping</span>

                    <span className="text-[#1f5c46]">To be confirmed</span>
                  </div>

                  <div className="my-6 border-t border-dashed border-gray-200" />

                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#10261f]">
                      Estimated total
                    </span>

                    <span className="text-2xl font-bold text-[#10261f]">
                      ₹{estimatedTotal.toFixed(2)}
                    </span>
                  </div>

                  <p className="mt-2 text-xs leading-5 text-gray-400">
                    {appliedCoupon
                      ? "Coupon discount is an estimate. The final order amount is determined by the backend."
                      : "Shipping charges are not included in this estimate."}
                  </p>

                  <div className="mt-5 rounded-xl bg-[#f4efe4] p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#1f5c46]">
                      Payment preference
                    </p>

                    <p className="mt-2 flex items-center gap-2 text-sm font-bold text-[#10261f]">
                      <Truck size={17} />
                      Cash on Delivery
                    </p>
                  </div>

                  <Button
                    type="button"
                    onClick={handlePlaceOrder}
                    disabled={
                      placingOrder || !selectedAddress || !cartItems.length
                    }
                    className="mt-7 flex w-full items-center justify-center gap-3 rounded-xl bg-[#10261f] py-4 text-sm font-semibold text-white transition hover:bg-[#1f5c46] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {placingOrder ? (
                      <>
                        <LoaderCircle size={17} className="animate-spin" />
                        Placing order...
                      </>
                    ) : (
                      <>
                        Place order
                        <ArrowRight size={17} />
                      </>
                    )}
                  </Button>

                  <div className="mt-6 space-y-4 border-t border-gray-100 pt-6">
                    <div className="flex items-center gap-3 text-xs text-gray-500">
                      <Truck size={18} className="text-[#1f5c46]" />
                      Delivery details saved securely
                    </div>

                    <div className="flex items-center gap-3 text-xs text-gray-500">
                      <ShieldCheck size={18} className="text-[#1f5c46]" />
                      Secure checkout experience
                    </div>
                  </div>
                </div>
              </div>

              <p className="mt-5 text-center text-xs text-gray-400">
                Thank you for choosing ELYORA.
              </p>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}

export default Checkout;
