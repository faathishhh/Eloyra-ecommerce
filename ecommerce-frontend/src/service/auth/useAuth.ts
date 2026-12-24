
import { useMutation } from "@tanstack/react-query";
import type { AxiosError } from "axios";

import {
  loginUser,
  adminLoginUser,
  registerUser,
  forgotPassword,
  verifyOtp,
  resetPassword,
} from "./authApi";

import type {
  LoginCredentials,
  LoginResponse,
  RegisterCredentials,
  RegisterResponse,
  ForgotPasswordCredentials,
  VerifyOtpCredentials,
  ResetPasswordCredentials,
  ResetPasswordResponse,
  AuthApiError,
} from "./types";

export const useLogin = () =>
  useMutation<
    LoginResponse,
    AxiosError<AuthApiError> | Error,
    LoginCredentials
  >({
    mutationFn: loginUser,
  });

export const useAdminLogin = () =>
  useMutation<
    LoginResponse,
    AxiosError<AuthApiError> | Error,
    LoginCredentials
  >({
    mutationFn: adminLoginUser,
  });

export const useRegister = () =>
  useMutation<
    RegisterResponse,
    AxiosError<AuthApiError>,
    RegisterCredentials
  >({
    mutationFn: registerUser,
  });

export const useForgotPassword = () =>
  useMutation<
    { email: string },
    AxiosError<AuthApiError>,
    ForgotPasswordCredentials
  >({
    mutationFn: forgotPassword,
  });

export const useVerifyOtp = () =>
  useMutation<
    string,
    AxiosError<AuthApiError>,
    VerifyOtpCredentials
  >({
    mutationFn: verifyOtp,
  });

export const useResetPassword = () =>
  useMutation<
    ResetPasswordResponse,
    AxiosError<AuthApiError>,
    ResetPasswordCredentials
  >({
    mutationFn: resetPassword,
  });
