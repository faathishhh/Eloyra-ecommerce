
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  getAdminInventory,
  getAdminProductVariants,
  getAdminInventoryProducts,
  getAdminStockMovements,
  createInventory,
  updateInventory,
  createStockMovement,
} from "./inventoryApi";
import type {
  CreateInventoryInput,
  UpdateInventoryInput,
  CreateStockMovementInput,
} from "./types";

export const adminInventoryKeys = {
  all: ["admin-inventory"] as const,
  variants: ["admin-product-variants"] as const,
  products: ["admin-inventory-products"] as const,
  movements: ["admin-stock-movements"] as const,
};

export const useAdminInventory = () =>
  useQuery({
    queryKey: adminInventoryKeys.all,
    queryFn: getAdminInventory,
  });

export const useAdminProductVariants = () =>
  useQuery({
    queryKey: adminInventoryKeys.variants,
    queryFn: getAdminProductVariants,
  });

export const useAdminInventoryProducts = () =>
  useQuery({
    queryKey: adminInventoryKeys.products,
    queryFn: getAdminInventoryProducts,
  });

export const useAdminStockMovements = () =>
  useQuery({
    queryKey: adminInventoryKeys.movements,
    queryFn: getAdminStockMovements,
  });

export const useCreateInventory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateInventoryInput) => createInventory(data),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: adminInventoryKeys.all }),
        queryClient.invalidateQueries({ queryKey: adminInventoryKeys.variants }),
      ]);
    },
  });
};

export const useUpdateInventory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateInventoryInput) => updateInventory(data),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: adminInventoryKeys.all,
      });
    },
  });
};

export const useCreateStockMovement = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateStockMovementInput) =>
      createStockMovement(data),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: adminInventoryKeys.all }),
        queryClient.invalidateQueries({ queryKey: adminInventoryKeys.movements }),
        queryClient.invalidateQueries({ queryKey: adminInventoryKeys.variants }),
      ]);
    },
  });
};
