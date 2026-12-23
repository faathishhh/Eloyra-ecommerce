import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import type { AxiosError } from "axios";
import { Eye, EyeOff, Mail, Lock, ArrowRight } from "lucide-react";

import AuthLayout from "../../components/AuthLayout";
import { useAuth } from "../../context/AuthContext";
import API from "../../api/axios";

interface LoginFormData {
  email: string;
  password: string;
}

interface LoginResult {
  isAdmin: boolean;
}

interface ApiErrorData {
  detail?: string;
  message?: string;
  email?: string[];
  password?: string[];
  [key: string]: unknown;
}

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState<LoginFormData>({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const loginMutation = useMutation<
    LoginResult,
    AxiosError<ApiErrorData>,
    LoginFormData
  >({
    mutationFn: async ({ email, password }) => {
      // Step 1: Authenticate user
      await login(email, password);

      // Step 2: Check admin access
      try {
        await API.get("dashboard/");
        return { isAdmin: true };
      } catch (adminError) {
        const status = (
          adminError as AxiosError<ApiErrorData>
        ).response?.status;

        if (status === 403) {
          return { isAdmin: false };
        }

        throw adminError;
      }
    },

    onSuccess: ({ isAdmin }) => {
      if (isAdmin) {
        // Step 3: Trigger ELYORA loading animation
        window.dispatchEvent(new Event("showElyoraLoader"));

        // Step 4: Navigate to admin dashboard
        navigate("/admin", { replace: true });
      } else {
        // Normal customer
        navigate("/", { replace: true });
      }
    },

    onError: (error) => {
      console.error("Login error:", error.response?.data || error);

      const data = error.response?.data;

      setError(
        data?.detail ||
          data?.email?.[0] ||
          data?.password?.[0] ||
          error.message ||
          "Invalid email or password.",
      );
    },
  });

  const loading = loginMutation.isPending;

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    loginMutation.mutate(formData);
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Enter your details below to access your account and continue shopping."
      footer={
        <>
          Don't have an account?{" "}
          <Link
            to="/register"
            className="font-semibold text-[#1f5c46] hover:underline"
          >
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="bg-red-50 border border-red-100 text-red-600 p-3 rounded-xl text-sm">
            {error}
          </div>
        )}

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Email Address
          </label>

          <div className="relative">
            <Mail
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              required
              className="w-full pl-12 pr-4 py-3 bg-[#f4efe4] border border-gray-200 rounded-xl outline-none focus:border-[#1f5c46] focus:ring-4 focus:ring-[#1f5c46]/10 transition"
            />
          </div>
        </div>

        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="text-sm font-semibold text-gray-700">
              Password
            </label>

            <Link
              to="/forgot-password"
              className="text-xs font-semibold text-[#1f5c46] hover:underline"
            >
              Forgot password?
            </Link>
          </div>

          <div className="relative">
            <Lock
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type={showPassword ? "text" : "password"}
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              required
              className="w-full pl-12 pr-12 py-3 bg-[#f4efe4] border border-gray-200 rounded-xl outline-none focus:border-[#1f5c46] focus:ring-4 focus:ring-[#1f5c46]/10 transition"
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#1f5c46]"
            >
              {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-3 bg-[#10261f] hover:bg-[#1f5c46] text-white py-3.5 rounded-xl font-semibold transition duration-300 disabled:opacity-60"
        >
          {loading ? "Signing in..." : "Sign In"}
          {!loading && <ArrowRight size={19} />}
        </button>
      </form>
    </AuthLayout>
  );
}

export default Login;