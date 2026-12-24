
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface LoginResponse {
  access: string;
  refresh: string;
  [key: string]: unknown;
}

export interface RegisterCredentials {
  email: string;
  password: string;
  confirm_password: string;
}

export interface RegisterResponse {
  [key: string]: unknown;
}

export interface ForgotPasswordCredentials {
  email: string;
}

export interface ForgotPasswordResponse {
  email: string;
  [key: string]: unknown;
}

export interface VerifyOtpCredentials {
  email: string;
  otp: string;
}

export interface VerifyOtpResponse {
  [key: string]: unknown;
}

export interface ResetPasswordCredentials {
  email: string;
  new_password: string;
  confirm_password: string;
}

export interface ResetPasswordResponse {
  [key: string]: unknown;
}

export interface AuthApiError {
  detail?: string;
  message?: string;
  email?: string[];
  password?: string[];
  confirm_password?: string[];
  new_password?: string[];
  otp?: string[];
  [key: string]: unknown;
}
