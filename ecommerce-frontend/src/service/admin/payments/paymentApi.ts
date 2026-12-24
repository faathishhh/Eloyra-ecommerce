
import API from "../../../api/axios";
import type {
  Payment,
  PaymentListResponse,
} from "./types";

export const getAdminPayments = async (): Promise<Payment[]> => {
  const response = await API.get<PaymentListResponse>("payments/");
  const data = response.data;

  return Array.isArray(data) ? data : data.results ?? [];
};
