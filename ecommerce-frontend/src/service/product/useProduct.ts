import { useQuery } from "@tanstack/react-query";

import {
  getShopCatalog,
  getProducts,
  getProductImages,
  getProductVariants,
  getProductDetails,
} from "./productApi";

export const productKeys = {
  all: ["products"] as const,
  catalog: () => [...productKeys.all, "catalog"] as const,
  lists: () => [...productKeys.all, "list"] as const,
  images: () => [...productKeys.all, "images"] as const,
  variants: () => [...productKeys.all, "variants"] as const,
  detail: (id: number | string) =>
    [...productKeys.all, "detail", id] as const,
};

// Fetch complete shop catalogue.
export const useShopCatalog = () => {
  return useQuery({
    queryKey: productKeys.catalog(),
    queryFn: getShopCatalog,
  });
};

// Individual reusable queries.
export const useProducts = () => {
  return useQuery({
    queryKey: productKeys.lists(),
    queryFn: getProducts,
  });
};

export const useProductImages = () => {
  return useQuery({
    queryKey: productKeys.images(),
    queryFn: getProductImages,
  });
};

export const useProductVariants = () => {
  return useQuery({
    queryKey: productKeys.variants(),
    queryFn: getProductVariants,
  });
};

// Fetch individual product details.
export const useProductDetails = (
  productId: number | string | undefined,
) => {
  return useQuery({
    queryKey: productKeys.detail(productId ?? ""),
    queryFn: () => getProductDetails(productId!),
    enabled: !!productId,
  });
};