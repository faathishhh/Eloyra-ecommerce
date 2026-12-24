
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForgotPassword } from "../../service/auth/useAuth";
import type { AxiosError } from "axios";

import AuthLayout from "../../components/AuthLayout";
import {
  ArrowRight,
  LoaderCircle,
  Mail,
} from "lucide-react";

const schema = z.object({
  email: z.string().email("Enter a valid email address"),
});

type FormData = z.infer<typeof schema>;

interface ApiErrorData {
  detail?: string;
  message?: string;
  email?: string[];
}

const ForgotPassword = () => {
  const navigate = useNavigate();
  const forgotPasswordMutation = useForgotPassword();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = (formData: FormData) => {
    forgotPasswordMutation.mutate(
      { email: formData.email },
      {
        onSuccess: () => {
          navigate("/verify-otp", {
            state: { email: formData.email },
          });
        },
        onError: (error: AxiosError<ApiErrorData>) => {
          const data = error.response?.data;

          if (data?.email?.[0]) {
            setError("email", {
              type: "server",
              message: data.email[0],
            });
            return;
          }

          setError("root.server", {
            type: "server",
            message:
              data?.detail ||
              data?.message ||
              "Unable to send verification code. Please try again.",
          });
        },
      },
    );
  };

  const loading = forgotPasswordMutation.isPending;

  return (
    <AuthLayout
      title="Forgot password?"
      subtitle="Enter your registered email address and we'll send you a verification code."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Email address
          </label>

          <div className="relative">
            <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />

            <input
              type="email"
              placeholder="Enter your email"
              {...register("email")}
              className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-12 pr-4 outline-none transition focus:border-[#168675] focus:ring-2 focus:ring-[#168675]/10"
            />
          </div>

          {errors.email && (
            <p className="mt-1 text-sm text-red-500">
              {errors.email.message}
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
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#092e2b] py-3 font-semibold text-white transition hover:bg-[#168675] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <>
              <LoaderCircle className="h-5 w-5 animate-spin" />
              Sending...
            </>
          ) : (
            <>
              Send verification code
              <ArrowRight className="h-5 w-5" />
            </>
          )}
        </button>
      </form>
    </AuthLayout>
  );
};

export default ForgotPassword;
