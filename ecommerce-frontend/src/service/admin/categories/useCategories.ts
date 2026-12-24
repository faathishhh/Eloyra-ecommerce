import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getAdminCategories,
  saveAdminCategory,
  deleteAdminCategory,
} from "./categoryApi";

import type { Category } from "./types";

export const adminCategoryKeys = {
  all: ["admin-categories"] as const,
};

export const useAdminCategories = () =>
  useQuery({
    queryKey: adminCategoryKeys.all,
    queryFn: getAdminCategories,
  });

export const useSaveAdminCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: saveAdminCategory,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: adminCategoryKeys.all,
      });
    },
  });
};

export const useDeleteAdminCategory = () => {
  const queryClient = useQueryClient();

  return useMutation<number, Error, number>({
    mutationFn: deleteAdminCategory,
    onSuccess: async (deletedId) => {
      queryClient.setQueryData<Category[]>(
        adminCategoryKeys.all,
        (oldCategories = []) =>
          oldCategories.filter((category) => category.id !== deletedId),
      );

      await queryClient.invalidateQueries({
        queryKey: adminCategoryKeys.all,
      });
    },
  });
};