
export interface ContactFormData {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ContactResponse {
  detail?: string;
}

export interface ContactApiError {
  detail?: string;
  [key: string]: unknown;
}
