import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import type { AxiosError } from "axios";
import toast from "react-hot-toast";

import {
  getAdminShipments,
  getAdminShipmentOrders,
  getAdminShipmentTracking,
  createAdminShipment,
  updateAdminShipmentStatus,
  createAdminTrackingUpdate,
} from "./shipmentApi";

import type {
  ApiErrorData,
  Shipment,
  ShipmentFormValues,
  TrackingFormValues,
  UpdateShipmentVariables,
  UpdateShipmentContext,
  TrackingUpdate,
} from "./types";

export const shipmentQueryKeys = {
  shipments: ["admin-shipments"],
  orders: ["admin-shipment-orders"],
  tracking: ["admin-shipment-tracking"],
};

export const useAdminShipments = () => {
  return useQuery<Shipment[], AxiosError<ApiErrorData>>({
    queryKey: shipmentQueryKeys.shipments,
    queryFn: getAdminShipments,
  });
};

export const useAdminShipmentOrders = () => {
  return useQuery({
    queryKey: shipmentQueryKeys.orders,
    queryFn: getAdminShipmentOrders,
  });
};

export const useAdminShipmentTracking = () => {
  return useQuery<TrackingUpdate[], AxiosError<ApiErrorData>>({
    queryKey: shipmentQueryKeys.tracking,
    queryFn: getAdminShipmentTracking,
  });
};

export const useCreateAdminShipment = () => {
  const queryClient = useQueryClient();

  return useMutation<
    Shipment,
    AxiosError<ApiErrorData>,
    ShipmentFormValues
  >({
    mutationFn: createAdminShipment,

    onSuccess: (newShipment) => {
      queryClient.setQueryData<Shipment[]>(
        shipmentQueryKeys.shipments,
        (current = []) => [
          newShipment,
          ...current.filter(
            (item) => Number(item.id) !== Number(newShipment.id),
          ),
        ],
      );

      queryClient.invalidateQueries({
        queryKey: shipmentQueryKeys.shipments,
      });

      queryClient.invalidateQueries({
        queryKey: shipmentQueryKeys.tracking,
      });

      toast.success("Shipment created successfully!");
    },

    onError: (error) => {
      toast.error(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          "Unable to create shipment.",
      );
    },
  });
};

export const useUpdateAdminShipmentStatus = () => {
  const queryClient = useQueryClient();

  return useMutation<
    Shipment,
    AxiosError<ApiErrorData>,
    UpdateShipmentVariables,
    UpdateShipmentContext
  >({
    mutationFn: ({ shipmentId, status }) =>
      updateAdminShipmentStatus(shipmentId, status),

    onMutate: async ({ shipmentId, status }) => {
      await queryClient.cancelQueries({
        queryKey: shipmentQueryKeys.shipments,
      });

      const previousShipments =
        queryClient.getQueryData<Shipment[]>(
          shipmentQueryKeys.shipments,
        );

      queryClient.setQueryData<Shipment[]>(
        shipmentQueryKeys.shipments,
        (current = []) =>
          current.map((shipment) =>
            Number(shipment.id) === Number(shipmentId)
              ? { ...shipment, status }
              : shipment,
          ),
      );

      return { previousShipments };
    },

    onError: (error, _variables, context) => {
      if (context?.previousShipments) {
        queryClient.setQueryData(
          shipmentQueryKeys.shipments,
          context.previousShipments,
        );
      }

      toast.error(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          "Unable to update shipment status.",
      );
    },

    onSuccess: (updatedShipment) => {
      queryClient.setQueryData<Shipment[]>(
        shipmentQueryKeys.shipments,
        (current = []) =>
          current.map((shipment) =>
            Number(shipment.id) === Number(updatedShipment.id)
              ? updatedShipment
              : shipment,
          ),
      );

      queryClient.invalidateQueries({
        queryKey: shipmentQueryKeys.tracking,
      });

      toast.success("Shipment status updated.");
    },

    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: shipmentQueryKeys.shipments,
      });
    },
  });
};

export const useCreateAdminTrackingUpdate = () => {
  const queryClient = useQueryClient();

  return useMutation<
    TrackingUpdate,
    AxiosError<ApiErrorData>,
    TrackingFormValues
  >({
    mutationFn: createAdminTrackingUpdate,

    onSuccess: (newUpdate) => {
      queryClient.setQueryData<TrackingUpdate[]>(
        shipmentQueryKeys.tracking,
        (current = []) => [newUpdate, ...current],
      );

      queryClient.invalidateQueries({
        queryKey: shipmentQueryKeys.tracking,
      });

      queryClient.invalidateQueries({
        queryKey: shipmentQueryKeys.shipments,
      });

      toast.success("Tracking update added!");
    },

    onError: (error) => {
      toast.error(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          "Unable to add tracking update.",
      );
    },
  });
};