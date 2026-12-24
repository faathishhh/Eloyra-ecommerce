
import { useQuery } from "@tanstack/react-query";
import { getCategories } from "./categoryApi";

export const categoryKeys = {
  all: ["categories"] as const,
  lists: () => [...categoryKeys.all, "list"] as const,
  page: () => [...categoryKeys.all, "page"] as const,
};

export const useCategories = () => {
  return useQuery({
    queryKey: categoryKeys.page(),
    queryFn: getCategories,
    staleTime: 1000 * 60 * 5,
  });
};
