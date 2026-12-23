
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import type { AxiosError } from "axios";

import {
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  Loader2,
  CheckCircle,
} from "lucide-react";

import AuthLayout from "../../components/AuthLayout";
import API from "../../api/axios";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, "Password must contain at least 8 characters."),
    confirmPassword: z
      .string()
      .min(1, "Please confirm your password."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;

interface LocationState {
  email?: string;
}

interface ApiErrorData {
  detail?: string;
  message?: string;
  new_password?: string[];
  confirm_password?: string[];
}

function ResetPassword() {
  const location = useLocation();
  const navigate = useNavigate();

  const state = location.state as LocationState | null;
  const email = state?.email || "";

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  const resetMutation = useMutation<
    unknown,
    Error | AxiosError<ApiErrorData>,
    ResetPasswordFormData
  >({
    mutationFn: async (formData) => {
      if (!email) {
        throw new Error(
          "Email address is missing. Please restart the password reset process."
        );
      }

      const response = await API.post("reset-password/", {
        email,
        new_password: formData.password,
        confirm_password: formData.confirmPassword,
      });

      return response.data;
    },

    onSuccess: () => {
      navigate("/login", {
        state: {
          message: "Password reset successfully. Please log in.",
        },
      });
    },

    onError: (error) => {
      if ("response" in error && error.response) {
        const data = error.response.data;

        const passwordError = data?.new_password?.[0];
        const confirmPasswordError = data?.confirm_password?.[0];

        if (passwordError) {
          setError("password", {
            type: "server",
            message: passwordError,
          });
        }

        if (confirmPasswordError) {
          setError("confirmPassword", {
            type: "server",
            message: confirmPasswordError,
          });
        }

        if (!passwordError && !confirmPasswordError) {
          setError("root.server", {
            type: "server",
            message:
              data?.detail ||
              data?.message ||
              "Unable to reset password. Please try again.",
          });
        }

        return;
      }

      setError("root.server", {
        type: "server",
        message: error.message,
      });
    },
  });

  const onSubmit = (formData: ResetPasswordFormData) => {
    resetMutation.mutate(formData);
  };

  return (
    <AuthLayout
      title="Create new password"
      subtitle="Choose a strong password to keep your ELYORA account secure."
      footer={
        <Link
          to="/login"
          className="inline-flex items-center gap-2 text-[#1f5c46] font-semibold hover:text-[#10261f] transition"
        >
          <ArrowLeft size={16} />
          Back to Login
        </Link>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="flex items-center gap-3 bg-[#f4efe4] border border-[#dfe5d6] p-3 rounded-xl">
          <CheckCircle size={20} className="text-[#1f5c46] shrink-0" />

          <p className="text-sm text-[#10261f]">
            Set a new password for{" "}
            <strong>{email || "your account"}</strong>
          </p>
        </div>

        {!email && (
          <div className="bg-red-50 border border-red-100 text-red-600 text-sm p-3 rounded-xl">
            Email address is missing. Please restart the password reset process.
          </div>
        )}

        <div>
          <Label
            htmlFor="password"
            className="block text-sm font-semibold text-[#10261f] mb-2"
          >
            New Password
          </Label>

          <div className="relative">
            <Lock
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 z-10"
            />

            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter new password"
              {...register("password")}
              className="w-full pl-11 pr-12 py-3.5 border border-gray-200 rounded-xl text-sm"
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#1f5c46]"
            >
              {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>

          {errors.password && (
            <p className="text-red-600 text-sm mt-2">
              {errors.password.message}
            </p>
          )}
        </div>

        <div>
          <Label
            htmlFor="confirmPassword"
            className="block text-sm font-semibold text-[#10261f] mb-2"
          >
            Confirm New Password
          </Label>

          <div className="relative">
            <Lock
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 z-10"
            />

            <Input
              id="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Confirm new password"
              {...register("confirmPassword")}
              className="w-full pl-11 pr-12 py-3.5 border border-gray-200 rounded-xl text-sm"
            />

            <button
              type="button"
              onClick={() =>
                setShowConfirmPassword(!showConfirmPassword)
              }
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#1f5c46]"
            >
              {showConfirmPassword ? (
                <EyeOff size={19} />
              ) : (
                <Eye size={19} />
              )}
            </button>
          </div>

          {errors.confirmPassword && (
            <p className="text-red-600 text-sm mt-2">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        {errors.root?.server && (
          <div className="bg-red-50 border border-red-100 text-red-600 text-sm p-3 rounded-xl">
            {errors.root.server.message}
          </div>
        )}

        <Button
          type="submit"
          disabled={resetMutation.isPending || !email}
          className="w-full bg-[#10261f] hover:bg-[#1f5c46] disabled:opacity-60 text-white py-3.5 rounded-xl font-semibold flex items-center justify-center gap-2 transition shadow-lg shadow-[#10261f]/10"
        >
          {resetMutation.isPending ? (
            <>
              <Loader2 size={19} className="animate-spin" />
              Updating Password...
            </>
          ) : (
            <>
              Reset Password
              <ArrowRight size={18} />
            </>
          )}
        </Button>
      </form>
    </AuthLayout>
  );
}

export default ResetPassword;
