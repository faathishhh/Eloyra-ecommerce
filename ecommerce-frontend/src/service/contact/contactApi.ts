
import API from "../../api/axios";

import type {
  ContactFormData,
  ContactResponse,
} from "./types";

export const sendContactMessage = async (
  formData: ContactFormData,
): Promise<ContactResponse> => {
  const response = await API.post<ContactResponse>("contacts/", {
    name: formData.name.trim(),
    email: formData.email.trim(),
    subject: formData.subject.trim(),
    message: formData.message.trim(),
  });

  return response.data;
};
