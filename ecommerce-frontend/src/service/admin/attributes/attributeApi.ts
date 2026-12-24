import API from "../../../api/axios";

import type {
  Product,
  ProductAttribute,
  AttributeValue,
  DashboardProductsResponse,
  AttributeListResponse,
  AttributeValueListResponse,
  AttributeMutationVariables,
  AttributeValueMutationVariables,
} from "./types";

export const getAdminAttributeProducts = async (): Promise<Product[]> => {
  const response = await API.get<DashboardProductsResponse>(
    "dashboard/products/",
  );

  return response.data.products ?? [];
};

export const getAdminProductAttributes = async (): Promise<
  ProductAttribute[]
> => {
  const response = await API.get<AttributeListResponse>(
    "product-attributes/",
  );

  const data = response.data;
  return Array.isArray(data) ? data : data.results ?? [];
};

export const getAdminAttributeValues = async (): Promise<
  AttributeValue[]
> => {
  const response = await API.get<AttributeValueListResponse>(
    "attribute-values/",
  );

  const data = response.data;
  return Array.isArray(data) ? data : data.results ?? [];
};

export const saveAdminAttribute = async ({
  id,
  payload,
}: AttributeMutationVariables): Promise<ProductAttribute> => {
  if (id !== null) {
    const response = await API.patch<ProductAttribute>(
      `product-attributes/${id}/`,
      payload,
    );
    return response.data;
  }

  const response = await API.post<ProductAttribute>(
    "product-attributes/",
    payload,
  );

  return response.data;
};

export const deleteAdminAttribute = async (
  id: number,
): Promise<number> => {
  await API.delete(`product-attributes/${id}/`);
  return id;
};

export const saveAdminAttributeValue = async ({
  id,
  payload,
}: AttributeValueMutationVariables): Promise<AttributeValue> => {
  if (id !== null) {
    const response = await API.patch<AttributeValue>(
      `attribute-values/${id}/`,
      payload,
    );
    return response.data;
  }

  const response = await API.post<AttributeValue>(
    "attribute-values/",
    payload,
  );

  return response.data;
};

export const deleteAdminAttributeValue = async (
  id: number,
): Promise<number> => {
  await API.delete(`attribute-values/${id}/`);
  return id;
};