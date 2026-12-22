import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  Package,
  MapPin,
  CalendarDays,
  Download,
  LoaderCircle,
  FileText,
  Truck,
  Clock,
  CheckCircle2,
  Circle,
  Navigation,
} from "lucide-react";

import Navbar from "../../components/Navbar";
import API from "../../api/axios";

function OrderDetails() {
  const { id } = useParams();

  const [order, setOrder] = useState(null);
  const [shipment, setShipment] = useState(null);
  const [trackingUpdates, setTrackingUpdates] = useState([]);

  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    const fetchOrderDetails = async () => {
      try {
        const response = await API.get(`orders/${id}/`);
        setOrder(response.data);

        // Fetch shipment and tracking information
        try {
          const [shipmentResponse, trackingResponse] = await Promise.all([
            API.get("shipments/"),
            API.get("shipment-tracking/"),
          ]);

          const currentShipment = shipmentResponse.data.find(
            (item) => Number(item.order) === Number(id),
          );

          if (currentShipment) {
            setShipment(currentShipment);

            const updates = trackingResponse.data
              .filter(
                (item) => Number(item.shipment) === Number(currentShipment.id),
              )
              .sort((a, b) => new Date(a.updated_at) - new Date(b.updated_at));

            setTrackingUpdates(updates);
          }
        } catch (trackingError) {
          console.error("Shipment tracking error:", trackingError);
        }
      } catch (error) {
        console.error("Order fetch error:", error);
        toast.error("Unable to load order details");
      } finally {
        setLoading(false);
      }
    };

    fetchOrderDetails();
  }, [id]);

  const downloadInvoice = async () => {
    try {
      setDownloading(true);

      const response = await API.get(`orders/${id}/invoice/`, {
        responseType: "blob",
      });

      const file = new Blob([response.data], {
        type: response.headers["content-type"] || "application/pdf",
      });

      const url = window.URL.createObjectURL(file);
      const link = document.createElement("a");

      link.href = url;
      link.download = `ELYORA-Invoice-${id}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);

      toast.success("Invoice downloaded");
    } catch (error) {
      console.error("Invoice download error:", error);
      toast.error("Unable to download invoice");
    } finally {
      setDownloading(false);
    }
  };

  const formatDate = (date) =>
    date
      ? new Date(date).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "long",
          year: "numeric",
        })
      : "Not available";

  const formatDateTime = (date) =>
    date
      ? new Date(date).toLocaleString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })
      : "Not available";

  const statusStyle = (status) => {
    const value = status?.toLowerCase();

    if (value === "delivered") return "bg-green-100 text-green-700";
    if (value === "cancelled") return "bg-red-100 text-red-700";
    if (value === "shipped") return "bg-blue-100 text-blue-700";

    return "bg-amber-100 text-amber-700";
  };

  const shipmentSteps = ["pending", "shipped", "delivered"];

  const getStepStatus = (step) => {
    const current = shipment?.shipment_status?.toLowerCase();

    if (current === "cancelled") return false;

    return shipmentSteps.indexOf(step) <= shipmentSteps.indexOf(current);
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center">
          <LoaderCircle className="animate-spin text-teal-700" size={35} />
        </div>
      </>
    );
  }

  if (!order) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex flex-col items-center justify-center gap-4">
          <Package size={45} className="text-gray-400" />
          <h2 className="text-xl font-semibold">Order not found</h2>
          <Link to="/my-orders" className="text-teal-700 font-semibold">
            Back to My Orders
          </Link>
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
        <div className="max-w-5xl mx-auto">
          <Link
            to="/my-orders"
            className="inline-flex items-center gap-2 text-gray-600 hover:text-teal-700 mb-7"
          >
            <ArrowLeft size={18} />
            Back to My Orders
          </Link>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div>
              <p className="text-sm text-gray-500 mb-2">Order #{order.id}</p>

              <h1 className="text-3xl font-bold text-[#10261f]">
                Order Details
              </h1>
            </div>

            <button
              onClick={downloadInvoice}
              disabled={downloading}
              className="flex items-center justify-center gap-2 bg-[#10261f] text-white px-5 py-3 rounded-xl hover:bg-[#1f5c46] disabled:opacity-60"
            >
              {downloading ? (
                <LoaderCircle size={18} className="animate-spin" />
              ) : (
                <Download size={18} />
              )}

              {downloading ? "Downloading..." : "Download Invoice"}
            </button>
          </div>

          {/* ORDER SUMMARY */}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
            <div className="bg-white rounded-2xl p-5 border border-gray-100">
              <CalendarDays className="text-teal-700 mb-3" />
              <p className="text-sm text-gray-500">Order Date</p>

              <p className="font-semibold mt-1">
                {formatDate(order.order_date)}
              </p>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-gray-100">
              <Package className="text-teal-700 mb-3" />
              <p className="text-sm text-gray-500">Order Status</p>

              <span
                className={`inline-block mt-2 px-3 py-1 rounded-full text-sm font-semibold capitalize ${statusStyle(order.status)}`}
              >
                {order.status || "Pending"}
              </span>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-gray-100">
              <FileText className="text-teal-700 mb-3" />
              <p className="text-sm text-gray-500">Total Amount</p>

              <p className="font-bold text-xl text-[#10261f] mt-1">
                ₹{Number(order.total_amount || 0).toFixed(2)}
              </p>
            </div>
          </div>

          {/* SHIPMENT TRACKING */}

          <section className="bg-white rounded-2xl border border-gray-100 p-5 sm:p-7 mb-6">
            <div className="flex items-center gap-3 mb-6">
              <Truck className="text-teal-700" size={24} />

              <div>
                <h2 className="text-xl font-bold text-[#10261f]">
                  Shipment Tracking
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                  Follow your order delivery progress
                </p>
              </div>
            </div>

            {!shipment ? (
              <div className="bg-[#f4efe4] rounded-xl p-6 text-center">
                <Package size={35} className="mx-auto text-gray-400 mb-3" />

                <h3 className="font-semibold text-gray-700">
                  Shipment not created yet
                </h3>

                <p className="text-sm text-gray-500 mt-2">
                  Tracking information will appear here once your order has been
                  prepared for shipping.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {/* COURIER DETAILS */}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-[#f4efe4] rounded-xl p-4">
                    <p className="text-sm text-gray-500 mb-1">
                      Courier Partner
                    </p>

                    <p className="font-semibold text-[#10261f]">
                      {shipment.courier_name}
                    </p>
                  </div>

                  <div className="bg-[#f4efe4] rounded-xl p-4">
                    <p className="text-sm text-gray-500 mb-1">
                      Tracking Number
                    </p>

                    <p className="font-semibold text-[#10261f] break-all">
                      {shipment.tracking_number}
                    </p>
                  </div>
                </div>

                {/* SHIPMENT STATUS */}

                <div>
                  <div className="flex items-center justify-between flex-wrap gap-3 mb-5">
                    <h3 className="font-semibold text-gray-800">
                      Delivery Progress
                    </h3>

                    <span
                      className={`px-3 py-1 rounded-full text-sm font-semibold capitalize ${statusStyle(shipment.shipment_status)}`}
                    >
                      {shipment.shipment_status}
                    </span>
                  </div>

                  {shipment.shipment_status === "cancelled" ? (
                    <div className="bg-red-50 text-red-700 p-4 rounded-xl flex items-center gap-3">
                      <Package size={22} />

                      <div>
                        <p className="font-semibold">Shipment Cancelled</p>

                        <p className="text-sm mt-1">
                          This shipment has been cancelled.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-2">
                      {shipmentSteps.map((step, index) => {
                        const completed = getStepStatus(step);

                        return (
                          <div
                            key={step}
                            className="flex flex-col items-center text-center"
                          >
                            <div
                              className={`w-10 h-10 rounded-full flex items-center justify-center ${
                                completed
                                  ? "bg-teal-700 text-white"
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
                              className={`text-sm mt-2 capitalize ${
                                completed
                                  ? "font-semibold text-teal-800"
                                  : "text-gray-400"
                              }`}
                            >
                              {step}
                            </p>

                            {index !== 2 && <div className="hidden" />}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
                    <div className="flex items-start gap-3">
                      <CalendarDays size={19} className="text-teal-700 mt-1" />

                      <div>
                        <p className="text-sm text-gray-500">Shipped Date</p>

                        <p className="font-medium text-gray-800">
                          {formatDate(shipment.shipped_at)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <CheckCircle2 size={19} className="text-teal-700 mt-1" />

                      <div>
                        <p className="text-sm text-gray-500">Delivered Date</p>

                        <p className="font-medium text-gray-800">
                          {formatDate(shipment.delivered_at)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* TRACKING HISTORY */}

                <div className="border-t border-gray-100 pt-6">
                  <h3 className="font-semibold text-gray-800 mb-5">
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
                            <div className="w-9 h-9 rounded-full bg-teal-50 text-teal-700 flex items-center justify-center">
                              <Navigation size={17} />
                            </div>

                            <div className="w-px flex-1 bg-gray-200 mt-2" />
                          </div>

                          <div className="flex-1 pb-4">
                            <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                              <h4 className="font-semibold text-[#10261f] capitalize">
                                {update.status}
                              </h4>

                              <span className="text-xs text-gray-500">
                                {formatDateTime(update.updated_at)}
                              </span>
                            </div>

                            <p className="text-sm text-gray-600 mt-1 flex items-center gap-2">
                              <MapPin size={15} />
                              {update.location}
                            </p>

                            {update.description && (
                              <p className="text-sm text-gray-500 mt-2">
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
          </section>

          {/* ORDERED PRODUCTS */}

          <section className="bg-white rounded-2xl border border-gray-100 p-5 sm:p-7 mb-6">
            <h2 className="text-xl font-bold text-[#10261f] mb-5">
              Ordered Products
            </h2>

            {items.length === 0 ? (
              <p className="text-gray-500">No order items available.</p>
            ) : (
              <div className="divide-y divide-gray-100">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                  >
                    <div>
                      <h3 className="font-semibold text-gray-800">
                        {item.product_name || "Product"}
                      </h3>

                      <p className="text-sm text-gray-500 mt-1">
                        {item.size && `Size: ${item.size}`}
                        {item.size && item.colour && " · "}
                        {item.colour && `Colour: ${item.colour}`}
                      </p>

                      <p className="text-sm text-gray-500 mt-1">
                        Quantity: {item.quantity}
                      </p>
                    </div>

                    <p className="font-semibold text-[#10261f]">
                      ₹
                      {Number(
                        item.line_total ??
                          Number(item.price || 0) * Number(item.quantity || 0),
                      ).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* DELIVERY ADDRESS */}

          <section className="bg-white rounded-2xl border border-gray-100 p-5 sm:p-7">
            <div className="flex items-center gap-3 mb-5">
              <MapPin className="text-teal-700" />

              <h2 className="text-xl font-bold text-[#10261f]">
                Delivery Address
              </h2>
            </div>

            <div className="text-gray-600 space-y-1">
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
          </section>
        </div>
      </main>
    </>
  );
}

export default OrderDetails;
