import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import type { AxiosError } from "axios";

import {
  Mail,
  ArrowRight,
  ArrowLeft,
  Loader2,
} from "lucide-react";

import AuthLayout from "../../components/AuthLayout";
import API from "../../api/axios";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Please enter your email address.")
    .email("Please enter a valid email address."),
});

type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

interface ApiErrorData {
  detail?: string;
  message?: string;
  email?: string[];
  [key: string]: unknown;
}

function ForgotPassword() {
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  const forgotPasswordMutation = useMutation<
    { email: string },
    AxiosError<ApiErrorData>,
    ForgotPasswordFormData
  >({
    mutationFn: async (formData) => {
      await API.post("forgot-password/", {
        email: formData.email,
      });

      return {
        email: formData.email,
      };
    },

    onSuccess: ({ email }) => {
      navigate("/verify-otp", {
        state: { email },
      });
    },

    onError: (error) => {
      console.error(
        "Forgot password error:",
        error.response?.data || error,
      );

      const data = error.response?.data;
      const emailError = data?.email?.[0];

      if (emailError) {
        setError("email", {
          type: "server",
          message: emailError,
        });
      }

      const serverMessage =
        data?.detail ||
        data?.message ||
        (!emailError
          ? "Unable to send OTP. Please try again."
          : "");

      if (typeof serverMessage === "string" && serverMessage) {
        setError("root.server", {
          type: "server",
          message: serverMessage,
        });
      }
    },
  });

  const loading = forgotPasswordMutation.isPending;

  const onSubmit = (formData: ForgotPasswordFormData) => {
    forgotPasswordMutation.mutate(formData);
  };

  return (
    <AuthLayout
      title="Forgot password?"
      subtitle="No worries! Enter your registered email address and we'll help you reset your password."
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
        {/* EMAIL */}

        <div>
          <Label
            htmlFor="email"
            className="block text-sm font-semibold text-[#10261f] mb-2"
          >
            Email Address
          </Label>

          <div className="relative">
            <Mail
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 z-10"
            />

            <Input
              id="email"
              type="email"
              placeholder="Enter your registered email"
              {...register("email")}
              className="w-full h-auto pl-12 pr-4 py-3.5 border border-gray-200 rounded-xl outline-none focus-visible:border-[#1f5c46] focus-visible:ring-2 focus-visible:ring-[#1f5c46]/10 transition text-sm"
            />
          </div>

          {errors.email && (
            <p className="text-red-500 text-xs mt-1">
              {errors.email.message}
            </p>
          )}
        </div>

        {/* SERVER ERROR */}

        {errors.root?.server?.message && (
          <div className="bg-red-50 border border-red-100 text-red-600 text-sm p-3 rounded-xl">
            {errors.root.server.message}
          </div>
        )}

        {/* SUBMIT */}

        <Button
          type="submit"
          disabled={loading}
          className="w-full h-auto bg-[#10261f] hover:bg-[#1f5c46] disabled:opacity-60 text-white py-3.5 rounded-xl font-semibold flex items-center justify-center gap-2 transition shadow-lg shadow-[#10261f]/10"
        >
          {loading ? (
            <>
              <Loader2 size={19} className="animate-spin" />
              Sending OTP...
            </>
          ) : (
            <>
              Send Verification Code
              <ArrowRight size={18} />
            </>
          )}
        </Button>
      </form>
    </AuthLayout>
  );
}

export default ForgotPassword;