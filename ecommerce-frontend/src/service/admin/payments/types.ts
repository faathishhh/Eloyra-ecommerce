
export interface PaymentTransaction {
  id: number;
  payment: number;
  gateway: string;
  gateway_reference: string;
  status: string;
  amount: number | string;
  created_at: string;
}

export interface Payment {
  id: number;
  order: number;
  amount: number | string;
  method: string;
  status: string;
  transactions: PaymentTransaction[];
  created_at: string;
  updated_at: string;
}

export type PaymentListResponse =
  | Payment[]
  | {
      results?: Payment[];
    };
