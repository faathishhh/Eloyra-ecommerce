export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CategoryForm {
  name: string;
  slug: string;
  description: string;
  is_active: boolean;
}

export type CategoryListResponse =
  | Category[]
  | {
      results?: Category[];
    };