
import API from "../../api/axios";
import type {
  Address,
  AddressFormData,
  ApiAddressList,
} from "./types";

export const getAddresses = async (): Promise<Address[]> => {
  const response = await API.get<ApiAddressList>("delivery-addresses/");
  const data = response.data;

  return Array.isArray(data) ? data : data.results ?? [];
};

export const saveAddress = async ({
  id,
  addressData,
}: {
  id: number | null;
  addressData: AddressFormData;
}): Promise<Address> => {
  if (id !== null) {
    const response = await API.patch<Address>(
      `delivery-addresses/${id}/`,
      addressData,
    );

    return response.data;
  }

  const response = await API.post<Address>(
    "delivery-addresses/",
    addressData,
  );

  return response.data;
};

export const deleteAddress = async (id: number): Promise<number> => {
  await API.delete(`delivery-addresses/${id}/`);
  return id;
};
