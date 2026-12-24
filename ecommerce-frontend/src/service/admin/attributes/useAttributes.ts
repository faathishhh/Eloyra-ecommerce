import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getAdminAttributeProducts,
  getAdminProductAttributes,
  getAdminAttributeValues,
  saveAdminAttribute,
  deleteAdminAttribute,
  saveAdminAttributeValue,
  deleteAdminAttributeValue,
} from "./attributeApi";

import type {
  ProductAttribute,
  AttributeValue,
} from "./types";

export const adminAttributeKeys = {
  products: ["admin-attribute-products"] as const,
  attributes: ["admin-product-attributes"] as const,
  values: ["admin-attribute-values"] as const,
};

export const useAdminAttributeProducts = () =>
  useQuery({
    queryKey: adminAttributeKeys.products,
    queryFn: getAdminAttributeProducts,
  });

export const useAdminProductAttributes = () =>
  useQuery({
    queryKey: adminAttributeKeys.attributes,
    queryFn: getAdminProductAttributes,
  });

export const useAdminAttributeValues = () =>
  useQuery({
    queryKey: adminAttributeKeys.values,
    queryFn: getAdminAttributeValues,
  });

const invalidateAttributeData = async (
  queryClient: ReturnType<typeof useQueryClient>,
) => {
  await Promise.all([
    queryClient.invalidateQueries({
      queryKey: adminAttributeKeys.attributes,
    }),
    queryClient.invalidateQueries({
      queryKey: adminAttributeKeys.values,
    }),
  ]);
};

export const useSaveAdminAttribute = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: saveAdminAttribute,
    onSuccess: async () => {
      await invalidateAttributeData(queryClient);
    },
  });
};

export const useDeleteAdminAttribute = () => {
  const queryClient = useQueryClient();

  return useMutation<number, Error, number>({
    mutationFn: deleteAdminAttribute,
    onSuccess: async (deletedId) => {
      queryClient.setQueryData<ProductAttribute[]>(
        adminAttributeKeys.attributes,
        (old = []) => old.filter((item) => item.id !== deletedId),
      );

      queryClient.setQueryData<AttributeValue[]>(
        adminAttributeKeys.values,
        (old = []) => old.filter((item) => item.attribute !== deletedId),
      );

      await invalidateAttributeData(queryClient);
    },
  });
};

export const useSaveAdminAttributeValue = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: saveAdminAttributeValue,
    onSuccess: async () => {
      await invalidateAttributeData(queryClient);
    },
  });
};

export const useDeleteAdminAttributeValue = () => {
  const queryClient = useQueryClient();

  return useMutation<number, Error, number>({
    mutationFn: deleteAdminAttributeValue,
    onSuccess: async (deletedId) => {
      queryClient.setQueryData<AttributeValue[]>(
        adminAttributeKeys.values,
        (old = []) => old.filter((item) => item.id !== deletedId),
      );

      await invalidateAttributeData(queryClient);
    },
  });
};