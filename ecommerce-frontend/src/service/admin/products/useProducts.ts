
import { useQuery } from "@tanstack/react-query";

import {
  getAdminProducts,
  getAdminProductDetails,
} from "./productApi";

export const adminProductKeys = {
  all: ["admin-products"] as const,

  details: ["admin-product-details"] as const,

  detail: (productId: number | string) =>
    [...adminProductKeys.details, productId] as const,
};

export const useAdminProducts = () => {
  return useQuery({
    queryKey: adminProductKeys.all,
    queryFn: getAdminProducts,
  });
};

export const useAdminProductDetails = (
  productId: number | string | null
) => {
  return useQuery({
    queryKey:
      productId !== null
        ? adminProductKeys.detail(productId)
        : [...adminProductKeys.details, "none"],

    queryFn: () =>
      getAdminProductDetails(productId as number | string),

    enabled: productId !== null,
  });
};
