
import API from "../../api/axios";
import type { ApiListResponse, Category } from "./types";

export const getCategories = async (): Promise<Category[]> => {
  const response = await API.get<
    Category[] | ApiListResponse<Category>
  >("categories/");

  const data = response.data;

  return Array.isArray(data) ? data : data.results ?? [];
};
