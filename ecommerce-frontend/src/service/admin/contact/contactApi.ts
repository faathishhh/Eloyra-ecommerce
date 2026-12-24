
import API from "../../../api/axios";
import type {
  ContactMessage,
  ContactMessagesResponse,
} from "./types";

export const getAdminContactMessages = async (): Promise<ContactMessage[]> => {
  const response = await API.get<ContactMessagesResponse>("contacts/");
  const data = response.data;

  return Array.isArray(data) ? data : data.results ?? [];
};
