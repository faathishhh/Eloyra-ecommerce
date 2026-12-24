
import API from "../../../api/axios";
import type {
  CustomerDetails,
  CustomersApiResponse,
} from "./types";

export const getAdminCustomers = async (): Promise<CustomersApiResponse> => {
  const response = await API.get<CustomersApiResponse>(
    "dashboard/customers/",
  );

  return response.data;
};

export const getAdminCustomerDetails = async (
  customerId: number | string,
): Promise<CustomerDetails> => {
  const response = await API.get<CustomerDetails>(
    `dashboard/customers/${customerId}/`,
  );

  return response.data;
};
