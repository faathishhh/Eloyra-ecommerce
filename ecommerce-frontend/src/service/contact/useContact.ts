
import { useMutation } from "@tanstack/react-query";

import { sendContactMessage } from "./contactApi";
import type { ContactFormData } from "./types";

export const useSendContactMessage = () => {
  return useMutation({
    mutationFn: (formData: ContactFormData) =>
      sendContactMessage(formData),
  });
};
