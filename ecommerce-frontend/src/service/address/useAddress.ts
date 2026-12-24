
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import type { AxiosError } from "axios";

import {
  getAddresses,
  saveAddress,
  deleteAddress,
} from "./addressApi";

import type {
  Address,
  AddressMutationVariables,
} from "./types";

export const addressKeys = {
  all: ["profile-addresses"] as const,
};

export const useAddresses = () => {
  return useQuery({
    queryKey: addressKeys.all,
    queryFn: getAddresses,
    staleTime: 1000 * 60 * 5,
  });
};

export const useSaveAddress = () => {
  const queryClient = useQueryClient();

  return useMutation<
    Address,
    AxiosError<Record<string, unknown>>,
    AddressMutationVariables
  >({
    mutationFn: saveAddress,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: addressKeys.all,
      });
    },
  });
};

export const useDeleteAddress = () => {
  const queryClient = useQueryClient();

  return useMutation<
    number,
    AxiosError<{ detail?: string }>,
    number
  >({
    mutationFn: deleteAddress,
    onSuccess: async (deletedId) => {
      queryClient.setQueryData<Address[]>(
        addressKeys.all,
        (oldAddresses = []) =>
          oldAddresses.filter((address) => address.id !== deletedId),
      );

      await queryClient.invalidateQueries({
        queryKey: addressKeys.all,
      });
    },
  });
};
