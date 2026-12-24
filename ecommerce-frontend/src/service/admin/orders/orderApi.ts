
import API from "../../../api/axios";
import type {
  ApiOrder,
  ApiOrdersResponse,
  OrderDetailResponse,
  StatusVariables,
} from "./types";

export const getAdminOrders = async (): Promise<ApiOrder[]> => {
  const response = await API.get<ApiOrdersResponse>(
    "dashboard/orders/",
  );

  return response.data.orders || [];
};

export const getAdminOrderDetails = async (
  orderId: number | string,
): Promise<OrderDetailResponse> => {
  const response = await API.get<OrderDetailResponse>(
    `dashboard/orders/${orderId}/`,
  );

  return response.data;
};

export const updateAdminOrderStatus = async ({
  orderId,
  status,
}: StatusVariables): Promise<{ new_status?: string }> => {
  const response = await API.post<{ new_status?: string }>(
    "order-status-history/",
    {
      order: orderId,
      new_status: status,
      note: "Order status updated by administrator",
    },
  );

  return response.data;
};
