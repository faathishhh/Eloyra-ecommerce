export type Id = number | string;

export interface ApiCollection<T> {
  results?: T[];
}

export type ApiListResponse<T> = T[] | ApiCollection<T>;

export interface ProductRating {
  product: Id;
  average_rating: number | string;
  total_reviews: number | string;
}

export interface Review {
  id: Id;
  user: Id;
  product: Id;
  rating: number | string;
  comment?: string | null;
  created_at?: string | null;
}

export interface ReviewData {
  reviews: Review[];
  productRating: ProductRating | null;
}

export interface ReviewFormData {
  rating: number;
  comment: string;
}

export interface ReviewMutationResult {
  data: Review;
  message: string;
}