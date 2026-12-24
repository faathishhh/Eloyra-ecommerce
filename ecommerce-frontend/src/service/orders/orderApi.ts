
import API from "../../api/axios";
import type {
  ApiList,
  Order,
  OrderDetailsData,
  OrderDetails,
  Shipment,
  TrackingUpdate,
} from "./types";

export const getMyOrders = async (): Promise<Order[]> => {
  const response = await API.get<ApiList<Order>>("orders/");
  const data = response.data;

  return Array.isArray(data) ? data : data.results ?? [];
};

export const getOrderDetails = async (
  id: string,
): Promise<OrderDetailsData> => {
  const response = await API.get<OrderDetails>(`orders/${id}/`);
  const order = response.data;

  let shipment: Shipment | null = null;
  let trackingUpdates: TrackingUpdate[] = [];

  try {
    const [shipmentResponse, trackingResponse] = await Promise.all([
      API.get<ApiList<Shipment>>("shipments/"),
      API.get<ApiList<TrackingUpdate>>("shipment-tracking/"),
    ]);

    const shipments = Array.isArray(shipmentResponse.data)
      ? shipmentResponse.data
      : shipmentResponse.data.results ?? [];

    const trackingList = Array.isArray(trackingResponse.data)
      ? trackingResponse.data
      : trackingResponse.data.results ?? [];

    const currentShipment = shipments.find(
      (item) => String(item.order) === String(id),
    );

    if (currentShipment) {
      shipment = currentShipment;

      trackingUpdates = trackingList
        .filter(
          (item) => String(item.shipment) === String(currentShipment.id),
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

export const downloadOrderInvoice = async (
  id: string,
): Promise<void> => {
  const response = await API.get<Blob>(`orders/${id}/invoice/`, {
    responseType: "blob",
  });

  const contentType = String(
    response.headers["content-type"] || "application/pdf",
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
