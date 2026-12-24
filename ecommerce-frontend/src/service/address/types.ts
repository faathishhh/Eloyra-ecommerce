
export interface Address {
  id: number;
  full_name: string;
  phone: string;
  address_line: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
}

export interface AddressFormData {
  full_name: string;
  phone: string;
  address_line: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
}

export type ApiAddressList =
  | Address[]
  | {
      results?: Address[];
    };

export interface AddressMutationVariables {
  id: number | null;
  addressData: AddressFormData;
}
