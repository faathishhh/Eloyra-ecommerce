import API from "../../../api/axios";
import type {
  Category,
  CategoryForm,
  CategoryListResponse,
} from "./types";

export const getAdminCategories = async (): Promise<Category[]> => {
  const response = await API.get<CategoryListResponse>("categories/");
  const data = response.data;

  return Array.isArray(data) ? data : data.results ?? [];
};

export const saveAdminCategory = async ({
  id,
  payload,
}: {
  id: number | null;
  payload: CategoryForm;
}): Promise<Category> => {
  if (id !== null) {
    const response = await API.patch<Category>(
      `categories/${id}/`,
      payload,
    );
    return response.data;
  }

  const response = await API.post<Category>("categories/", payload);
  return response.data;
};

export const deleteAdminCategory = async (
  id: number,
): Promise<number> => {
  await API.delete(`categories/${id}/`);
  return id;
};