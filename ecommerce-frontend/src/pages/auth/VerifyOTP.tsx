
import { useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useVerifyOtp } from "../../service/auth/useAuth";
import type { AxiosError } from "axios";

import AuthLayout from "../../components/AuthLayout";
import {
  ArrowRight,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";

const schema = z.object({
  otp: z
    .string()
    .length(6, "Enter the 6-digit verification code")
    .regex(/^\d{6}$/, "Verification code must contain only numbers"),
});

type FormData = z.infer<typeof schema>;

interface LocationState {
  email?: string;
}

interface ApiErrorData {
  detail?: string;
  message?: string;
  otp?: string[];
}

const VerifyOTP = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const state = location.state as LocationState | null;
  const email = state?.email || "";

  const verifyOtpMutation = useVerifyOtp();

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

    verifyOtpMutation.mutate(
      {
        email,
        otp: formData.otp,
      },
      {
        onSuccess: () => {
          navigate("/reset-password", {
            state: {
              email,
              otp: formData.otp,
            },
          });
        },
        onError: (error: AxiosError<ApiErrorData>) => {
          const data = error.response?.data;

          if (data?.otp?.[0]) {
            setError("otp", {
              type: "server",
              message: data.otp[0],
            });
            return;
          }

          setError("root.server", {
            type: "server",
            message:
              data?.detail ||
              data?.message ||
              "Invalid verification code. Please try again.",
          });
        },
      },
    );
  };

  const loading = verifyOtpMutation.isPending;

  return (
    <AuthLayout
      title="Verify your email"
      subtitle="Enter the 6-digit verification code sent to your email address."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="rounded-xl bg-[#b8e3d5]/30 p-4 text-sm text-[#092e2b]">
          Verification code sent to{" "}
          <span className="font-semibold">{email || "your email"}</span>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Verification code
          </label>

          <div className="relative">
            <ShieldCheck className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />

            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="Enter 6-digit code"
              {...register("otp")}
              className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-12 pr-4 tracking-[0.3em] outline-none transition focus:border-[#168675] focus:ring-2 focus:ring-[#168675]/10"
            />
          </div>

          {errors.otp && (
            <p className="mt-1 text-sm text-red-500">
              {errors.otp.message}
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
              Verifying...
            </>
          ) : (
            <>
              Verify code
              <ArrowRight className="h-5 w-5" />
            </>
          )}
        </button>
      </form>
    </AuthLayout>
  );
};

export default VerifyOTP;
