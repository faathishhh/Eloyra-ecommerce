
import API from "../../api/axios";

import type {
  LoginCredentials,
  LoginResponse,
  RegisterCredentials,
  RegisterResponse,
  ForgotPasswordCredentials,
  ForgotPasswordResponse,
  VerifyOtpCredentials,
  ResetPasswordCredentials,
  ResetPasswordResponse,
} from "./types";

export const loginUser = async (
  credentials: LoginCredentials,
): Promise<LoginResponse> => {
  const response = await API.post<LoginResponse>(
    "auth/login/",
    credentials,
  );

  return response.data;
};

export const adminLoginUser = async (
  credentials: LoginCredentials,
): Promise<LoginResponse> => {
  const response = await API.post<LoginResponse>(
    "auth/admin/login/",
    credentials,
  );

  return response.data;
};

export const registerUser = async (
  credentials: RegisterCredentials,
): Promise<RegisterResponse> => {
  const response = await API.post<RegisterResponse>(
    "auth/register/",
    credentials,
  );

  return response.data;
};

export const forgotPassword = async (
  credentials: ForgotPasswordCredentials,
): Promise<ForgotPasswordResponse> => {
  await API.post("auth/forgot-password/", credentials);

  return {
    email: credentials.email,
  };
};

export const verifyOtp = async (
  credentials: VerifyOtpCredentials,
): Promise<string> => {
  await API.post("auth/verify-otp/", credentials);

  return credentials.otp;
};

export const resetPassword = async (
  credentials: ResetPasswordCredentials,
): Promise<ResetPasswordResponse> => {
  const response = await API.post<ResetPasswordResponse>(
    "auth/reset-password/",
    credentials,
  );

  return response.data;
};
