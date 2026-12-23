
import { useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import type { AxiosResponse } from "axios";
import {
  ArrowLeft,
  Package,
  MapPin,
  CalendarDays,
  Download,
  LoaderCircle,
  FileText,
  Truck,
  CheckCircle2,
  Circle,
  Navigation,
} from "lucide-react";

import Navbar from "../../components/Navbar";
import API from "../../api/axios";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface OrderItem {
  id: number | string;
  product_name?: string | null;
  size?: string | null;
  colour?: string | null;
  quantity?: number | string | null;
  price?: number | string | null;
  line_total?: number | string | null;
}

interface Address {
  full_name?: string | null;
  phone?: string | null;
  address_line?: string | null;
  city?: string | null;
  state?: string | null;
  pincode?: string | null;
  country?: string | null;
}

interface Order {
  id: number | string;
  order_date?: string | null;
  status?: string | null;
  total_amount?: number | string | null;
  order_items?: OrderItem[];
  address_details?: Address | null;
}

interface Shipment {
  id: number | string;
  order: number | string;
  shipment_status?: string | null;
  courier_name?: string | null;
  tracking_number?: string | null;
  shipped_at?: string | null;
  delivered_at?: string | null;
}

interface TrackingUpdate {
  id: number | string;
  shipment: number | string;
  status?: string | null;
  updated_at?: string | null;
  location?: string | null;
  description?: string | null;
}

interface OrderDetailsData {
  order: Order;
  shipment: Shipment | null;
  trackingUpdates: TrackingUpdate[];
}

type ApiList<T> = T[] | { results?: T[] };

const getList = <T,>(response: AxiosResponse<ApiList<T>>): T[] =>
  Array.isArray(response.data) ? response.data : response.data.results || [];

const fetchOrderDetails = async (
  id: string,
): Promise<OrderDetailsData> => {
  const response = await API.get<Order>(`orders/${id}/`);
  const order = response.data;

  let shipment: Shipment | null = null;
  let trackingUpdates: TrackingUpdate[] = [];

  try {
    const [shipmentResponse, trackingResponse] = await Promise.all([
      API.get<ApiList<Shipment>>("shipments/"),
      API.get<ApiList<TrackingUpdate>>("shipment-tracking/"),
    ]);

    const shipments = getList(shipmentResponse);
    const trackingList = getList(trackingResponse);

    const currentShipment = shipments.find(
      (item) => Number(item.order) === Number(id),
    );

    if (currentShipment) {
      shipment = currentShipment;

      trackingUpdates = trackingList
        .filter(
          (item) => Number(item.shipment) === Number(currentShipment.id),
        )
        .sort(
          (a, b) =>
            new Date(a.updated_at || 0).getTime() -
            new Date(b.updated_at || 0).getTime(),
        );
    }
  } catch (trackingError) {
    console.error("Shipment tracking error:", trackingError);
  }

  return { order, shipment, trackingUpdates };
};

const downloadInvoiceFile = async (id: string): Promise<void> => {
  const response = await API.get<Blob>(`orders/${id}/invoice/`, {
    responseType: "blob",
  });

  const contentType = String(
    response.headers["content-type"] || "application/pdf"
  );

  const file = new Blob([response.data], {
    type: contentType,
  });

  const url = window.URL.createObjectURL(file);
  const link = document.createElement("a");

  link.href = url;
  link.download = `ELYORA-Invoice-${id}.pdf`;

  document.body.appendChild(link);
  link.click();
  link.remove();

  window.URL.revokeObjectURL(url);
};

function OrderDetails() {
  const { id } = useParams<{ id: string }>();

  const {
    data,
    isPending: loading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ["order-details", id],
    queryFn: () => fetchOrderDetails(id ?? ""),
    enabled: Boolean(id),
    staleTime: 1000 * 60 * 2,
  });

  const order = data?.order || null;
  const shipment = data?.shipment || null;
  const trackingUpdates = data?.trackingUpdates || [];

  const invoiceMutation = useMutation({
    mutationFn: () => downloadInvoiceFile(id ?? ""),
    onSuccess: () => {
      toast.success("Invoice downloaded");
    },
    onError: (error: Error) => {
      console.error("Invoice download error:", error);
      toast.error("Unable to download invoice");
    },
  });

  useEffect(() => {
    if (isError) {
      console.error("Order fetch error:", error);
      toast.error("Unable to load order details");
    }
  }, [isError, error]);

  const downloading = invoiceMutation.isPending;

  const formatDate = (date?: string | null): string =>
    date
      ? new Date(date).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
      : "Not available";

  const formatDateTime = (date?: string | null): string =>
    date
      ? new Date(date).toLocaleString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
      : "Not available";

  const statusStyle = (status?: string | null): string => {
    const value = status?.toLowerCase();

    if (value === "delivered") {
      return "bg-green-100 text-green-700 border-green-200";
    }
    if (value === "cancelled") {
      return "bg-red-100 text-red-700 border-red-200";
    }
    if (value === "shipped") {
      return "bg-blue-100 text-blue-700 border-blue-200";
    }

    return "bg-amber-100 text-amber-700 border-amber-200";
  };

  const shipmentSteps = ["pending", "shipped", "delivered"];

  const getStepStatus = (step: string): boolean => {
    const current = shipment?.shipment_status?.toLowerCase();

    if (current === "cancelled") return false;

    const currentIndex = shipmentSteps.indexOf(current || "");
    const stepIndex = shipmentSteps.indexOf(step);

    return currentIndex !== -1 && stepIndex <= currentIndex;
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="flex min-h-screen items-center justify-center">
          <LoaderCircle className="animate-spin text-[#1f5c46]" size={35} />
        </div>
      </>
    );
  }

  if (isError) {
    return (
      <>
        <Navbar />
        <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-5">
          <Package size={45} className="text-gray-400" />
          <h2 className="text-xl font-semibold text-[#10261f]">
            Unable to load order details
          </h2>
          <Button
            onClick={() => refetch()}
            disabled={isFetching}
            className="rounded-full bg-[#10261f] px-6 text-white hover:bg-[#1f5c46]"
          >
            {isFetching && <LoaderCircle size={17} className="animate-spin" />}
            {isFetching ? "Loading..." : "Try again"}
          </Button>
          <Button asChild variant="link" className="text-[#1f5c46]">
            <Link to="/my-orders">Back to My Orders</Link>
          </Button>
        </div>
      </>
    );
  }

  if (!order) {
    return (
      <>
        <Navbar />
        <div className="flex min-h-screen flex-col items-center justify-center gap-4">
          <Package size={45} className="text-gray-400" />
          <h2 className="text-xl font-semibold text-[#10261f]">
            Order not found
          </h2>
          <Button asChild variant="link" className="text-[#1f5c46]">
            <Link to="/my-orders">Back to My Orders</Link>
          </Button>
        </div>
      </>
    );
  }

  const items = order.order_items || [];
  const address = order.address_details || {};

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-[#f4efe4] px-4 py-10">
        <div className="mx-auto max-w-5xl">
          <Button
            asChild
            variant="ghost"
            className="mb-7 px-0 text-gray-600 hover:bg-transparent hover:text-[#1f5c46]"
          >
            <Link to="/my-orders">
              <ArrowLeft size={18} />
              Back to My Orders
            </Link>
          </Button>

          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="mb-2 text-sm text-gray-500">Order #{order.id}</p>
              <h1 className="text-3xl font-bold text-[#10261f]">
                Order Details
              </h1>
            </div>

            <Button
              onClick={() => invoiceMutation.mutate()}
              disabled={downloading}
              className="rounded-xl bg-[#10261f] px-5 py-6 text-white hover:bg-[#1f5c46]"
            >
              {downloading ? (
                <LoaderCircle size={18} className="animate-spin" />
              ) : (
                <Download size={18} />
              )}
              {downloading ? "Downloading..." : "Download Invoice"}
            </Button>
          </div>

          <div className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            <Card className="rounded-2xl border-gray-100 bg-white shadow-none">
              <CardContent className="p-5">
                <CalendarDays className="mb-3 text-[#1f5c46]" />
                <p className="text-sm text-gray-500">Order Date</p>
                <p className="mt-1 font-semibold text-[#10261f]">
                  {formatDate(order.order_date)}
                </p>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-gray-100 bg-white shadow-none">
              <CardContent className="p-5">
                <Package className="mb-3 text-[#1f5c46]" />
                <p className="text-sm text-gray-500">Order Status</p>
                <Badge
                  className={`mt-2 rounded-full border px-3 py-1 capitalize shadow-none ${statusStyle(order.status)}`}
                >
                  {order.status || "Pending"}
                </Badge>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-gray-100 bg-white shadow-none">
              <CardContent className="p-5">
                <FileText className="mb-3 text-[#1f5c46]" />
                <p className="text-sm text-gray-500">Total Amount</p>
                <p className="mt-1 text-xl font-bold text-[#10261f]">
                  ₹{Number(order.total_amount || 0).toFixed(2)}
                </p>
              </CardContent>
            </Card>
          </div>

          <Card className="mb-6 rounded-2xl border-gray-100 bg-white shadow-none">
            <CardContent className="p-5 sm:p-7">
              <div className="mb-6 flex items-center gap-3">
                <Truck className="text-[#1f5c46]" size={24} />
                <div>
                  <h2 className="text-xl font-bold text-[#10261f]">
                    Shipment Tracking
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Follow your order delivery progress
                  </p>
                </div>
              </div>

              {!shipment ? (
                <div className="rounded-xl bg-[#f4efe4] p-6 text-center">
                  <Package size={35} className="mx-auto mb-3 text-gray-400" />
                  <h3 className="font-semibold text-gray-700">
                    Shipment not created yet
                  </h3>
                  <p className="mt-2 text-sm text-gray-500">
                    Tracking information will appear here once your order has
                    been prepared for shipping.
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="rounded-xl bg-[#f4efe4] p-4">
                      <p className="mb-1 text-sm text-gray-500">
                        Courier Partner
                      </p>
                      <p className="font-semibold text-[#10261f]">
                        {shipment.courier_name || "Not available"}
                      </p>
                    </div>

                    <div className="rounded-xl bg-[#f4efe4] p-4">
                      <p className="mb-1 text-sm text-gray-500">
                        Tracking Number
                      </p>
                      <p className="break-all font-semibold text-[#10261f]">
                        {shipment.tracking_number || "Not available"}
                      </p>
                    </div>
                  </div>

                  <div>
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                      <h3 className="font-semibold text-gray-800">
                        Delivery Progress
                      </h3>
                      <Badge
                        className={`rounded-full border px-3 py-1 capitalize shadow-none ${statusStyle(shipment.shipment_status)}`}
                      >
                        {shipment.shipment_status || "Pending"}
                      </Badge>
                    </div>

                    {shipment.shipment_status?.toLowerCase() === "cancelled" ? (
                      <div className="flex items-center gap-3 rounded-xl bg-red-50 p-4 text-red-700">
                        <Package size={22} />
                        <div>
                          <p className="font-semibold">Shipment Cancelled</p>
                          <p className="mt-1 text-sm">
                            This shipment has been cancelled.
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-3 gap-2">
                        {shipmentSteps.map((step) => {
                          const completed = getStepStatus(step);

                          return (
                            <div
                              key={step}
                              className="flex flex-col items-center text-center"
                            >
                              <div
                                className={`flex h-10 w-10 items-center justify-center rounded-full ${completed
                                    ? "bg-[#1f5c46] text-white"
                                    : "bg-gray-100 text-gray-400"
                                  }`}
                              >
                                {completed ? (
                                  <CheckCircle2 size={21} />
                                ) : (
                                  <Circle size={21} />
                                )}
                              </div>
                              <p
                                className={`mt-2 text-sm capitalize ${completed
                                    ? "font-semibold text-[#1f5c46]"
                                    : "text-gray-400"
                                  }`}
                              >
                                {step}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="flex items-start gap-3">
                        <CalendarDays
                          size={19}
                          className="mt-1 text-[#1f5c46]"
                        />
                        <div>
                          <p className="text-sm text-gray-500">Shipped Date</p>
                          <p className="font-medium text-gray-800">
                            {formatDate(shipment.shipped_at)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <CheckCircle2
                          size={19}
                          className="mt-1 text-[#1f5c46]"
                        />
                        <div>
                          <p className="text-sm text-gray-500">
                            Delivered Date
                          </p>
                          <p className="font-medium text-gray-800">
                            {formatDate(shipment.delivered_at)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-gray-100 pt-6">
                    <h3 className="mb-5 font-semibold text-gray-800">
                      Tracking History
                    </h3>

                    {trackingUpdates.length === 0 ? (
                      <p className="text-sm text-gray-500">
                        No tracking updates available yet.
                      </p>
                    ) : (
                      <div className="space-y-5">
                        {trackingUpdates.map((update) => (
                          <div key={update.id} className="flex gap-4">
                            <div className="flex flex-col items-center">
                              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f4efe4] text-[#1f5c46]">
                                <Navigation size={17} />
                              </div>
                              <div className="mt-2 w-px flex-1 bg-gray-200" />
                            </div>

                            <div className="flex-1 pb-4">
                              <div className="flex flex-col gap-1 sm:flex-row sm:justify-between">
                                <h4 className="font-semibold capitalize text-[#10261f]">
                                  {update.status}
                                </h4>
                                <span className="text-xs text-gray-500">
                                  {formatDateTime(update.updated_at)}
                                </span>
                              </div>

                              <p className="mt-1 flex items-center gap-2 text-sm text-gray-600">
                                <MapPin size={15} />
                                {update.location || "Location unavailable"}
                              </p>

                              {update.description && (
                                <p className="mt-2 text-sm text-gray-500">
                                  {update.description}
                                </p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="mb-6 rounded-2xl border-gray-100 bg-white shadow-none">
            <CardContent className="p-5 sm:p-7">
              <h2 className="mb-5 text-xl font-bold text-[#10261f]">
                Ordered Products
              </h2>

              {items.length === 0 ? (
                <p className="text-gray-500">No order items available.</p>
              ) : (
                <div className="divide-y divide-gray-100">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <h3 className="font-semibold text-gray-800">
                          {item.product_name || "Product"}
                        </h3>
                        <p className="mt-1 text-sm text-gray-500">
                          {item.size && `Size: ${item.size}`}
                          {item.size && item.colour && " · "}
                          {item.colour && `Colour: ${item.colour}`}
                        </p>
                        <p className="mt-1 text-sm text-gray-500">
                          Quantity: {item.quantity}
                        </p>
                      </div>

                      <p className="font-semibold text-[#10261f]">
                        ₹
                        {Number(
                          item.line_total ??
                          Number(item.price || 0) *
                          Number(item.quantity || 0),
                        ).toFixed(2)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-gray-100 bg-white shadow-none">
            <CardContent className="p-5 sm:p-7">
              <div className="mb-5 flex items-center gap-3">
                <MapPin className="text-[#1f5c46]" />
                <h2 className="text-xl font-bold text-[#10261f]">
                  Delivery Address
                </h2>
              </div>

              <div className="space-y-1 text-gray-600">
                <p className="font-semibold text-gray-800">
                  {address.full_name || "Name unavailable"}
                </p>
                <p>{address.phone || "Phone unavailable"}</p>
                <p>{address.address_line || "Address unavailable"}</p>
                <p>
                  {[address.city, address.state, address.pincode]
                    .filter(Boolean)
                    .join(", ")}
                </p>
                <p>{address.country || "India"}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </>
  );
}

export default OrderDetails;
