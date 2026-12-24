
import API from "../../../api/axios";
import type {
  ApiList,
  Inventory,
  Product,
  ProductVariant,
  StockMovement,
  CreateInventoryInput,
  UpdateInventoryInput,
  CreateStockMovementInput,
} from "./types";

const getList = <T,>(data: ApiList<T>): T[] =>
  Array.isArray(data) ? data : data.results ?? [];

export const getAdminInventory = async (): Promise<Inventory[]> => {
  const response = await API.get<ApiList<Inventory>>("inventory/");
  return getList(response.data);
};

export const getAdminProductVariants = async (): Promise<ProductVariant[]> => {
  const response = await API.get<ApiList<ProductVariant>>(
    "product-variants/",
  );
  return getList(response.data);
};

export const getAdminInventoryProducts = async (): Promise<Product[]> => {
  const response = await API.get<ApiList<Product>>("products/");
  return getList(response.data);
};

export const getAdminStockMovements = async (): Promise<StockMovement[]> => {
  const response = await API.get<ApiList<StockMovement>>(
    "stock-movements/",
  );
  return getList(response.data);
};

export const createInventory = async (
  data: CreateInventoryInput,
): Promise<Inventory> => {
  const response = await API.post<Inventory>("inventory/", data);
  return response.data;
};

export const updateInventory = async ({
  id,
  reorder_level,
}: UpdateInventoryInput): Promise<Inventory> => {
  const response = await API.patch<Inventory>(`inventory/${id}/`, {
    reorder_level,
  });
  return response.data;
};

export const createStockMovement = async (
  data: CreateStockMovementInput,
): Promise<StockMovement> => {
  const response = await API.post<StockMovement>(
    "stock-movements/",
    data,
  );
  return response.data;
};
