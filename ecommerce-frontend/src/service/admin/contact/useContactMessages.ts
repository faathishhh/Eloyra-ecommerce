
import { useQuery } from "@tanstack/react-query";
import { getAdminContactMessages } from "./contactApi";

export const adminContactKeys = {
  all: ["admin-contact-messages"] as const,
};

export const useAdminContactMessages = () =>
  useQuery({
    queryKey: adminContactKeys.all,
    queryFn: getAdminContactMessages,
  });
