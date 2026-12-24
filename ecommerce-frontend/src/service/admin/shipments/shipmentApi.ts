import API from "../../../api/axios";

import type {
  ApiList,
  Shipment,
  Order,
  TrackingUpdate,
  ShipmentFormValues,
  TrackingFormValues,
  ShipmentOrdersResponse,
} from "./types";

const getList = <T,>(
  data: T[] | ApiList<T> | null | undefined,
): T[] => {
  if (Array.isArray(data)) return data;

  return Array.isArray(data?.results) ? data.results : [];
};

export const getAdminShipments = async (): Promise<Shipment[]> => {
  const response = await API.get<
    Shipment[] | ApiList<Shipment>
  >("shipments/");

  return getList(response.data);
};

export const getAdminShipmentOrders = async (): Promise<Order[]> => {
  const response = await API.get<ShipmentOrdersResponse>(
    "dashboard/orders/",
  );

  return response.data.orders ?? [];
};

export const getAdminShipmentTracking =
  async (): Promise<TrackingUpdate[]> => {
    const response = await API.get<
      TrackingUpdate[] | ApiList<TrackingUpdate>
    >("shipment-tracking/");

    return getList(response.data);
  };

export const createAdminShipment = async (
  values: ShipmentFormValues,
): Promise<Shipment> => {
  const response = await API.post<Shipment>("shipments/", {
    order: Number(values.order),
    carrier: values.courier_name.trim(),
    tracking_number: values.tracking_number.trim(),
  });

  return response.data;
};

export const updateAdminShipmentStatus = async (
  shipmentId: number | string,
  status: string,
): Promise<Shipment> => {
  const response = await API.patch<Shipment>(
    `shipments/${shipmentId}/`,
    { status },
  );

  return response.data;
};

export const createAdminTrackingUpdate = async (
  values: TrackingFormValues,
): Promise<TrackingUpdate> => {
  const response = await API.post<TrackingUpdate>(
    "shipment-tracking/",
    {
      shipment: Number(values.shipment),
      status: values.status,
      location: values.location.trim(),
      description: values.description.trim(),
    },
  );

  return response.data;
};