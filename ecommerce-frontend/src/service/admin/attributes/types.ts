export interface Product {
  id: number;
  name: string;
}

export interface ProductAttribute {
  id: number;
  product: number;
  name: string;
  value: string;
}

export interface AttributeValue {
  id: number;
  attribute: number;
  value: string;
}

export interface DashboardProductsResponse {
  products: Product[];
}

export type AttributePayload = {
  product: number;
  name: string;
  value: string;
};

export type AttributeValuePayload = {
  attribute: number;
  value: string;
};

export type AttributeMutationVariables = {
  id: number | null;
  payload: AttributePayload;
};

export type AttributeValueMutationVariables = {
  id: number | null;
  payload: AttributeValuePayload;
};

export type AttributeListResponse =
  | ProductAttribute[]
  | { results?: ProductAttribute[] };

export type AttributeValueListResponse =
  | AttributeValue[]
  | { results?: AttributeValue[] };