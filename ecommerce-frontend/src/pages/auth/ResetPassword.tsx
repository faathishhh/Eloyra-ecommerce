
import { useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import type { AxiosError } from "axios";
import { useState } from "react";

import AuthLayout from "../../components/AuthLayout";
import { useResetPassword } from "../../service/auth/useAuth";

import {
  ArrowRight,
  Eye,
  EyeOff,
  LoaderCircle,
  Lock,
} from "lucide-react";

const schema = z
  .object({
    password: z
      .string()
      .min(8, "Password must be at least 8 characters"),
    confirmPassword: z
      .string()
      .min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type FormData = z.infer<typeof schema>;

interface LocationState {
  email?: string;
  otp?: string;
}

interface ApiErrorData {
  detail?: string;
  message?: string;
  new_password?: string[];
  confirm_password?: string[];
}

const ResetPassword = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const state = location.state as LocationState | null;
  const email = state?.email || "";

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const resetPasswordMutation = useResetPassword();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = (formData: FormData) => {
    if (!email) return;

    resetPasswordMutation.mutate(
      {
        email,
        new_password: formData.password,
        confirm_password: formData.confirmPassword,
      },
      {
        onSuccess: () => {
          navigate("/login", {
            state: {
              message: "Password reset successfully. Please log in.",
            },
          });
        },
        onError: (error: Error | AxiosError<ApiErrorData>) => {
          const axiosError = error as AxiosError<ApiErrorData>;
          const data = axiosError.response?.data;

          if (data?.new_password?.[0]) {
            setError("password", {
              type: "server",
              message: data.new_password[0],
            });
            return;
          }

          if (data?.confirm_password?.[0]) {
            setError("confirmPassword", {
              type: "server",
              message: data.confirm_password[0],
            });
            return;
          }

          setError("root.server", {
            type: "server",
            message:
              data?.detail ||
              data?.message ||
              error.message ||
              "Unable to reset password. Please try again.",
          });
        },
      },
    );
  };

  const loading = resetPasswordMutation.isPending;

  return (
    <AuthLayout
      title="Create new password"
      subtitle="Choose a strong password that you haven't used before."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="rounded-xl bg-[#b8e3d5]/30 p-4 text-sm text-[#092e2b]">
          Resetting password for{" "}
          <span className="font-semibold">
            {email || "your account"}
          </span>
        </div>

        {!email && (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
            Email information is missing. Please restart the password reset
            process.
          </p>
        )}

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            New password
          </label>

          <div className="relative">
            <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />

            <input
              type={showPassword ? "text" : "password"}
              placeholder="Enter new password"
              {...register("password")}
              className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-12 pr-12 outline-none transition focus:border-[#168675] focus:ring-2 focus:ring-[#168675]/10"
            />

            <button
              type="button"
              onClick={() => setShowPassword((previous) => !previous)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showPassword ? (
                <EyeOff className="h-5 w-5" />
              ) : (
                <Eye className="h-5 w-5" />
              )}
            </button>
          </div>

          {errors.password && (
            <p className="mt-1 text-sm text-red-500">
              {errors.password.message}
            </p>
          )}
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Confirm new password
          </label>

          <div className="relative">
            <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />

            <input
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Confirm new password"
              {...register("confirmPassword")}
              className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-12 pr-12 outline-none transition focus:border-[#168675] focus:ring-2 focus:ring-[#168675]/10"
            />

            <button
              type="button"
              onClick={() =>
                setShowConfirmPassword((previous) => !previous)
              }
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showConfirmPassword ? (
                <EyeOff className="h-5 w-5" />
              ) : (
                <Eye className="h-5 w-5" />
              )}
            </button>
          </div>

          {errors.confirmPassword && (
            <p className="mt-1 text-sm text-red-500">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        {errors.root?.server && (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {errors.root.server.message}
          </p>
        )}

        <button
          type="submit"
          disabled={loading || !email}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#092e2b] py-3 font-semibold text-white transition hover:bg-[#168675] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <>
              <LoaderCircle className="h-5 w-5 animate-spin" />
              Resetting...
            </>
          ) : (
            <>
              Reset password
              <ArrowRight className="h-5 w-5" />
            </>
          )}
        </button>
      </form>
    </AuthLayout>
  );
};

export default ResetPassword;
