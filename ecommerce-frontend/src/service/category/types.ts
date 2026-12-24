
export interface Category {
  id: number;
  name: string;
}

export interface ApiListResponse<T> {
  results?: T[];
}
