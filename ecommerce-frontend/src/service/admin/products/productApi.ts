
import API from "../../../api/axios";

import type {
  DashboardProductsResponse,
  Product,
} from "./types";

export const getAdminProducts =
  async (): Promise<DashboardProductsResponse> => {
    const response = await API.get<DashboardProductsResponse>(
      "dashboard/products/"
    );

    return response.data;
  };

export const getAdminProductDetails = async (
  productId: number | string
): Promise<Product> => {
  const response = await API.get<Product>(
    `dashboard/products/${productId}/`
  );

  return response.data;
};
