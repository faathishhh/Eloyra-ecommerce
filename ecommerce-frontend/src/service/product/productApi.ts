
import API from "../../api/axios";

import type {
  ApiListResponse,
  ShopProduct,
  ProductImage,
  ProductVariant,
  Category,
  ShopCatalog,
  ProductDetailsData,
} from "./types";


const getList = <T,>(data: ApiListResponse<T>): T[] => {
  return Array.isArray(data) ? data : data.results ?? [];
};

// Fetch the complete shop catalogue.
export const getShopCatalog = async (): Promise<ShopCatalog> => {
  const [
    productsResponse,
    imagesResponse,
    variantsResponse,
    categoriesResponse,
  ] = await Promise.all([
    API.get<ApiListResponse<ShopProduct>>("products/"),
    API.get<ApiListResponse<ProductImage>>("product-images/"),
    API.get<ApiListResponse<ProductVariant>>("product-variants/"),
    API.get<ApiListResponse<Category>>("categories/"),
  ]);

  return {
    products: getList(productsResponse.data),
    images: getList(imagesResponse.data),
    variants: getList(variantsResponse.data),
    categories: getList(categoriesResponse.data),
  };
};

// Individual product data functions for reuse elsewhere.
export const getProducts = async (): Promise<ShopProduct[]> => {
  const response =
    await API.get<ApiListResponse<ShopProduct>>("products/");

  return getList(response.data);
};

export const getProductImages = async (): Promise<ProductImage[]> => {
  const response =
    await API.get<ApiListResponse<ProductImage>>("product-images/");

  return getList(response.data);
};

export const getProductVariants = async (): Promise<ProductVariant[]> => {
  const response =
    await API.get<ApiListResponse<ProductVariant>>("product-variants/");

  return getList(response.data);
};

// Fetch one product with its images and active variants.
export const getProductDetails = async (
  productId: number | string,
): Promise<ProductDetailsData> => {
  const [productResponse, imagesResponse, variantsResponse] =
    await Promise.all([
      API.get<ShopProduct>(`products/${productId}/`),
      API.get<ApiListResponse<ProductImage>>("product-images/"),
      API.get<ApiListResponse<ProductVariant>>("product-variants/"),
    ]);

  const product = productResponse.data;

  const images = getList(imagesResponse.data)
    .filter((image) => String(image.product) === String(productId))
    .sort(
      (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0),
    );

  const variants = getList(variantsResponse.data).filter(
    (variant) =>
      String(variant.product) === String(productId) &&
      variant.is_active !== false,
  );

  return {
    product,
    images,
    variants,
  };
};
