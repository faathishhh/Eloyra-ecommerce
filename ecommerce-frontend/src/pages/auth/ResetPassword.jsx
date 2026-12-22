import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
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

function ResetPassword() {
  const location = useLocation();
  const navigate = useNavigate();

  const email = location.state?.email || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email) {
      setError(
        "Email address is missing. Please restart the password reset process.",
      );
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      await API.post("reset-password/", {
        email,
        new_password: password,
        confirm_password: confirmPassword,
      });

      navigate("/login", {
        state: {
          message: "Password reset successfully. Please log in.",
        },
      });
    } catch (error) {
      const data = error.response?.data;

      setError(
        data?.detail ||
          data?.message ||
          data?.new_password?.[0] ||
          data?.confirm_password?.[0] ||
          "Unable to reset password. Please try again.",
      );
    } finally {
      setLoading(false);
    }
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
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="flex items-center gap-3 bg-[#f4efe4] border border-[#dfe5d6] p-3 rounded-xl">
          <CheckCircle size={20} className="text-[#1f5c46]" />
          <p className="text-sm text-[#10261f]">
            Set a new password for <strong>{email || "your account"}</strong>
          </p>
        </div>

        <div>
          <label className="block text-sm font-semibold text-[#10261f] mb-2">
            New Password
          </label>

          <div className="relative">
            <Lock
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type={showPassword ? "text" : "password"}
              placeholder="Enter new password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full pl-11 pr-12 py-3.5 border border-gray-200 rounded-xl outline-none focus:border-[#1f5c46] focus:ring-2 focus:ring-[#1f5c46]/10 text-sm transition"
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

        <div>
          <label className="block text-sm font-semibold text-[#10261f] mb-2">
            Confirm New Password
          </label>

          <div className="relative">
            <Lock
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              className="w-full pl-11 pr-12 py-3.5 border border-gray-200 rounded-xl outline-none focus:border-[#1f5c46] focus:ring-2 focus:ring-[#1f5c46]/10 text-sm transition"
            />

            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#1f5c46]"
            >
              {showConfirmPassword ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-100 text-red-600 text-sm p-3 rounded-xl">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#10261f] hover:bg-[#10261f] disabled:opacity-60 text-white py-3.5 rounded-xl font-semibold flex items-center justify-center gap-2 transition shadow-lg shadow-[#10261f]/10"
        >
          {loading ? (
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
        </button>
      </form>
    </AuthLayout>
  );
}

export default ResetPassword;
