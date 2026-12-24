
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import type { AxiosError } from "axios";

import { Eye, EyeOff, Mail, Lock, ArrowRight } from "lucide-react";

import AuthLayout from "../../components/AuthLayout";
import { useRegister } from "../../service/auth/useAuth";
import type { AuthApiError } from "../../service/auth/types";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

const registerSchema = z
  .object({
    email: z
      .string()
      .min(1, "Email address is required.")
      .email("Please enter a valid email address."),

    password: z.string().min(1, "Password is required."),

    confirmPassword: z.string().min(1, "Please confirm your password."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

type RegisterFormData = z.infer<typeof registerSchema>;

function Register() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [success, setSuccess] = useState("");

  const registerMutation = useRegister();

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const loading = registerMutation.isPending;

  const onSubmit = (formData: RegisterFormData) => {
    setSuccess("");
    clearErrors("root");

    registerMutation.mutate(
      {
        email: formData.email,
        password: formData.password,
        confirm_password: formData.confirmPassword,
      },
      {
        onSuccess: () => {
          setSuccess("Account created successfully!");

          setTimeout(() => {
            navigate("/login");
          }, 1500);
        },

        onError: (error) => {
          const data = (
            error as AxiosError<AuthApiError>
          ).response?.data;

          console.error("Registration error:", data || error);

          if (data?.email?.[0]) {
            setError("email", {
              type: "server",
              message: data.email[0],
            });
          }

          if (data?.password?.[0]) {
            setError("password", {
              type: "server",
              message: data.password[0],
            });
          }

          if (data?.confirm_password?.[0]) {
            setError("confirmPassword", {
              type: "server",
              message: data.confirm_password[0],
            });
          }

          const serverMessage =
            data?.detail ||
            data?.message ||
            (!data?.email?.[0] &&
            !data?.password?.[0] &&
            !data?.confirm_password?.[0]
              ? "Registration failed. Please try again."
              : "");

          if (typeof serverMessage === "string" && serverMessage) {
            setError("root.server", {
              type: "server",
              message: serverMessage,
            });
          }
        },
      },
    );
  };

  return (
    <AuthLayout
      title="Create account"
      subtitle="Join ELYORA today and discover a better way to shop."
      footer={
        <>
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-[#1f5c46] hover:underline"
          >
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {errors.root?.server?.message && (
          <div className="bg-red-50 border border-red-100 text-red-600 p-3 rounded-xl text-sm">
            {errors.root.server.message}
          </div>
        )}

        {success && (
          <div className="bg-green-50 border border-green-100 text-green-700 p-3 rounded-xl text-sm">
            {success}
          </div>
        )}

        <div>
          <Label
            htmlFor="email"
            className="block text-sm font-semibold text-gray-700 mb-2"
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
              placeholder="you@example.com"
              {...register("email")}
              className="w-full h-auto pl-12 pr-4 py-3 bg-[#f4efe4] border border-gray-200 rounded-xl outline-none focus-visible:border-[#1f5c46] focus-visible:ring-4 focus-visible:ring-[#1f5c46]/10 transition"
            />
          </div>

          {errors.email && (
            <p className="text-red-500 text-xs mt-1">
              {errors.email.message}
            </p>
          )}
        </div>

        <div>
          <Label
            htmlFor="password"
            className="block text-sm font-semibold text-gray-700 mb-2"
          >
            Password
          </Label>

          <div className="relative">
            <Lock
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 z-10"
            />

            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Create a password"
              {...register("password")}
              className="w-full h-auto pl-12 pr-12 py-3 bg-[#f4efe4] border border-gray-200 rounded-xl outline-none focus-visible:border-[#1f5c46] focus-visible:ring-4 focus-visible:ring-[#1f5c46]/10 transition"
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#1f5c46] z-10"
            >
              {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>

          {errors.password && (
            <p className="text-red-500 text-xs mt-1">
              {errors.password.message}
            </p>
          )}
        </div>

        <div>
          <Label
            htmlFor="confirmPassword"
            className="block text-sm font-semibold text-gray-700 mb-2"
          >
            Confirm Password
          </Label>

          <div className="relative">
            <Lock
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 z-10"
            />

            <Input
              id="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Confirm your password"
              {...register("confirmPassword")}
              className="w-full h-auto pl-12 pr-12 py-3 bg-[#f4efe4] border border-gray-200 rounded-xl outline-none focus-visible:border-[#1f5c46] focus-visible:ring-4 focus-visible:ring-[#1f5c46]/10 transition"
            />

            <button
              type="button"
              onClick={() =>
                setShowConfirmPassword(!showConfirmPassword)
              }
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#1f5c46] z-10"
            >
              {showConfirmPassword ? (
                <EyeOff size={19} />
              ) : (
                <Eye size={19} />
              )}
            </button>
          </div>

          {errors.confirmPassword && (
            <p className="text-red-500 text-xs mt-1">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        <Button
          type="submit"
          disabled={loading}
          className="w-full h-auto flex items-center justify-center gap-3 bg-[#10261f] hover:bg-[#1f5c46] text-white py-3.5 rounded-xl font-semibold transition duration-300 disabled:opacity-60"
        >
          {loading ? "Creating Account..." : "Create Account"}

          {!loading && <ArrowRight size={19} />}
        </Button>
      </form>
    </AuthLayout>
  );
}

export default Register;
